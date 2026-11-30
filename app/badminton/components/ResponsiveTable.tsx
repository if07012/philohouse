'use client';

import { useMemo, useState } from 'react';
import { Empty, Pagination, Spin, Table } from 'antd';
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
  /** Full custom card per row on mobile — takes precedence over the generic label/value card. */
  renderMobileCard?: (record: T, index: number) => React.ReactNode;
}

export function ResponsiveTable<T extends object>({
  columns,
  mobileTitleColumnKey,
  renderMobileCard,
  dataSource,
  loading,
  pagination,
  rowKey,
  size,
  scroll,
  ...rest
}: ResponsiveTableProps<T>) {
  const isMobile = useIsMobile();
  const [page, setPage] = useState(1);

  // Mobile always pages (10 per card list) — rendering hundreds of cards at once is slow.
  const pageSize = useMemo(() => {
    if (typeof pagination === 'object' && pagination.pageSize) return pagination.pageSize;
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

  const pageCount = Math.max(Math.ceil(allData.length / pageSize), 1);
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const pageData = allData.slice(start, start + pageSize);

  const titleCol =
    columns.find((c) => c.key === mobileTitleColumnKey) ??
    columns.find((c) => c.key !== 'actions' && !hiddenOnMobile(c));
  const detailCols = columns.filter((c) => c.key !== 'actions' && c !== titleCol && !hiddenOnMobile(c));
  const actionCol = columns.find((c) => c.key === 'actions');

  return (
    <div className="badminton-mobile-list">
      {loading && (
        <div className="flex justify-center py-2">
          <Spin size="small" />
        </div>
      )}
      {pageData.map((record, rowIndex) => {
        const index = start + rowIndex;
        const card = renderMobileCard?.(record, index);
        if (card) {
          return (
            <div className="bd-card bd-mcard" key={getRowKeyValue(rowKey, record, index)}>
              {card}
            </div>
          );
        }
        return (
          <div className="bd-card bd-mcard" key={getRowKeyValue(rowKey, record, index)}>
            {titleCol && (
              <div className="bd-mcard-title">{getColumnValue(titleCol, record, index)}</div>
            )}
            <div className="flex flex-col gap-1.5 mt-2">
              {detailCols.map((col) => (
                <div
                  key={String(col.key ?? col.dataIndex)}
                  className="flex justify-between items-start gap-3 text-sm"
                >
                  <span className="shrink-0 max-w-[45%]" style={{ color: 'var(--bd-muted)' }}>
                    {getColumnTitle(col)}
                  </span>
                  <span className="text-right flex-1 min-w-0 break-words">
                    {getColumnValue(col, record, index)}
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
                  const rendered = actionCol.render(undefined, record, index);
                  if (rendered && typeof rendered === 'object' && 'children' in rendered) {
                    return (rendered as { children: React.ReactNode }).children;
                  }
                  return rendered as React.ReactNode;
                })()}
              </div>
            )}
          </div>
        );
      })}
      {pageCount > 1 && (
        <div className="bd-mpage">
          <span className="bd-mpage-info">
            {start + 1}–{Math.min(start + pageSize, allData.length)} dari {allData.length}
          </span>
          <Pagination
            simple
            size="small"
            showSizeChanger={false}
            current={current}
            pageSize={pageSize}
            total={allData.length}
            onChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
