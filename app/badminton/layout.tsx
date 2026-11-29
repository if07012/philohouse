'use client';

import { ConfigProvider } from 'antd';
import idID from 'antd/locale/id_ID';
import './components/badminton.css';

/* Modal and Drawer render in a portal outside .badminton-root, so they get the
 * `bd-scope` class instead (see badminton.css, which styles
 * `:is(.badminton-root, .bd-scope)` for the same reason). */
export const PORTAL_SCOPE = 'bd-scope';

export default function BadmintonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConfigProvider
      locale={idID}
      // Portalled surfaces need the token scope class so `bd-*` styles reach them.
      modal={{ classNames: { root: PORTAL_SCOPE } }}
      drawer={{ classNames: { root: PORTAL_SCOPE } }}
      theme={{
        // Fixed cssVar key keeps the generated class names stable between SSR and hydration.
        cssVar: { key: 'badminton' },
        token: {
          colorPrimary: '#711E01',
          colorInfo: '#888AF4',
          colorSuccess: '#0FA976',
          colorWarning: '#CE8508',
          colorError: '#C5173D',
          colorLink: '#711E01',
          colorBgBase: '#F4EAFE',
          colorBgLayout: '#F4EAFE',
          colorBgContainer: '#FFFFFF',
          colorText: '#1B1830',
          colorTextSecondary: '#363150',
          colorTextTertiary: '#5A5281',
          colorBorder: '#ECEBF3',
          colorBorderSecondary: '#F4F4F8',
          borderRadius: 10,
          borderRadiusLG: 10,
          borderRadiusSM: 6,
          borderRadiusXS: 4,
          fontFamily: '"Source Serif 4", system-ui, sans-serif',
          fontFamilyCode: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 14,
          controlHeight: 36,
          boxShadow: '0 4px 12px rgba(27, 24, 48, 0.12)',
          boxShadowSecondary: '0 2px 4px rgba(27, 24, 48, 0.08)',
        },
        components: {
          Modal: {
            contentBg: 'var(--bd-card)',
            headerBg: 'var(--bd-card)',
            titleFontSize: 16,
          },
          Drawer: {
            colorBgElevated: 'var(--bd-card)',
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
