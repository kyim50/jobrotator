import type { ReactNode } from "react";

/**
 * A quick fade as each page arrives. Deliberately a plain CSS animation, not
 * a view transition: the new page shows the moment it is ready, with nothing
 * frozen or delayed while the old page animates out.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <div className="page-in">{children}</div>;
}
