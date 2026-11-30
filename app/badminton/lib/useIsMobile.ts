'use client';

import { Grid } from 'antd';

/** True below the desktop breakpoint (1024px) — tablet uses cards, not a squeezed table. */
export function useIsMobile(): boolean {
  const screens = Grid.useBreakpoint();
  return screens.lg !== true;
}

/** Drawer width: full screen below desktop, fixed on desktop. */
export function usePanelWidth(desktopWidth: number | string = 560): number | string {
  const isMobile = useIsMobile();
  return isMobile ? '100%' : desktopWidth;
}
