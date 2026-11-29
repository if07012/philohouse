'use client';

import { useMemo, useState } from 'react';
import { Button, Empty, Spin, Table } from 'antd';
import type { ColumnType, TableProps } from 'antd/es/table';
import { useIsMobile } from '../lib/useIsMobile';

export type ResponsiveColumn<T> = ColumnType<T> & {
  hideOnMobile?: boolean;
  mobileLabel?: React.ReactNode;
};

function getFieldValue<T extends object>(
  record: T,
  dataIndex: ColumnType<T>['dataIndex']
): unknown {
  if (!dataIndex) return undefined;
  if (Array.isArray(dataIndex)) {
    return dataIndex.reduce<unknown>(
      (obj, key) => (obj as Record<string, unknown> | undefined)?.[key as string],
      record
    );
  }
  return (record as Record<string, unknown>)[dataIndex as string];
}

function getColumnValue<T extends object>(
  col: ResponsiveColumn<T>,
  record: T,
  index: number
): React.ReactNode {
  const value = getFieldValue(record, col.dataIndex);
  if (col.render) {
    const rendered = col.render(value, record, index);
    if (rendered && typeof rendered === 'object' && 'children' in rendered) {
      return (rendered as { children: React.ReactNode }).children;
    }
    return rendered as React.ReactNode;
  }
  if (value === null || value === undefined || value === '') return '-';
  return value as React.ReactNode;
}

function getColumnTitle<T extends object>(col: ResponsiveColumn<T>): React.ReactNode {
  if (col.mobileLabel) return col.mobileLabel;
  if (typeof col.title === 'string' || typeof col.title === 'number') return col.title;
  if (col.key) return String(col.key);
  if (col.dataIndex) return String(col.dataIndex);
  return '';
}

function getRowKeyValue<T extends object>(
  rowKey: TableProps<T>['rowKey'],
  record: T,
  index: number
): string {
  if (typeof rowKey === 'function') return String(rowKey(record));
  if (rowKey) return String(getFieldValue(record, rowKey as ColumnType<T>['dataIndex']));
  return String(index);
}

/** A column antd would hide below md (e.g. responsive: ['md']) is hidden in the card list too. */
function hiddenOnMobile<T>(col: ResponsiveColumn<T>): boolean {
  if (col.hideOnMobile) return true;
  if (!col.responsive) return false;
  return !col.responsive.includes('xs') && !col.responsive.includes('sm');
}

interface ResponsiveTableProps<T extends object> extends Omit<TableProps<T>, 'columns'> {
  columns: ResponsiveColumn<T>[];
  /** Column key used as card title on mobile; defaults to first non-action column */
  mobileTitleColumnKey?: string;
}

export function ResponsiveTable<T extends object>({
  columns,
  mobileTitleColumnKey,
  dataSource,
  loading,
  pagination,
  rowKey,
  size,
  scroll,
  ...rest
}: ResponsiveTableProps<T>) {
  const isMobile = useIsMobile();
  const [visibleCount, setVisibleCount] = useState(10);

  const pageSize = useMemo(() => {
    if (pagination === false) return Infinity;
    if (typeof pagination === 'object') return pagination.pageSize ?? 10;
    return 10;
  }, [pagination]);

  if (!isMobile) {
    return (
      <div className="badminton-table-scroll bd-table-pane">
        <Table
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          pagination={false}
          rowKey={rowKey}
          scroll={scroll ?? { x: 'max-content' }}
          size={size}
          sticky
          {...rest}
        />
      </div>
    );
  }

  const allData = dataSource ?? [];
  const shown = Math.max(visibleCount, pageSize);
  const pageData = allData.slice(0, shown);

  const titleCol =
    columns.find((c) => c.key === mobileTitleColumnKey) ??
    columns.find((c) => c.key !== 'actions' && !hiddenOnMobile(c));
  const detailCols = columns.filter((c) => c.key !== 'actions' && c !== titleCol && !hiddenOnMobile(c));
  const actionCol = columns.find((c) => c.key === 'actions');

  if (loading && allData.length === 0) {
    return (
      <div className="flex justify-center py-8">
        <Spin />
      </div>
    );
  }

  if (allData.length === 0) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  return (
    <div className="badminton-mobile-list">
      {loading && (
        <div className="flex justify-center py-2">
          <Spin size="small" />
        </div>
      )}
      {pageData.map((record, rowIndex) => (
        <div className="bd-card" style={{ padding: 14 }} key={getRowKeyValue(rowKey, record, rowIndex)}>
          {titleCol && (
            <div className="mb-2" style={{ fontWeight: 600, fontSize: 14 }}>
              {getColumnValue(titleCol, record, rowIndex)}
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            {detailCols.map((col) => (
              <div
                key={String(col.key ?? col.dataIndex)}
                className="flex justify-between items-start gap-3 text-sm"
              >
                <span className="shrink-0 max-w-[45%]" style={{ color: 'var(--bd-muted)' }}>
                  {getColumnTitle(col)}
                </span>
                <span className="text-right flex-1 min-w-0 break-words">
                  {getColumnValue(col, record, rowIndex)}
                </span>
              </div>
            ))}
          </div>
          {actionCol?.render && (
            <div
              className="mt-3 pt-2 flex justify-end"
              style={{ borderTop: '1px solid var(--bd-n-150)' }}
            >
              {(() => {
                const rendered = actionCol.render(undefined, record, rowIndex);
                if (rendered && typeof rendered === 'object' && 'children' in rendered) {
                  return (rendered as { children: React.ReactNode }).children;
                }
                return rendered as React.ReactNode;
              })()}
            </div>
          )}
        </div>
      ))}
      {shown < allData.length && (
        <Button
          block
          onClick={() => setVisibleCount(shown + pageSize)}
          loading={loading}
        >
          Tampilkan {Math.min(pageSize, allData.length - shown)} lagi
          <span className="ml-1 opacity-60">
            ({shown}/{allData.length})
          </span>
        </Button>
      )}
    </div>
  );
}
