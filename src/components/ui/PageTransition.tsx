import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page so navigating to it fades the old page out quickly and lets
 * the new one rise in. Lives in each page, not the layout, because layouts
 * persist across navigations and never enter or exit.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
