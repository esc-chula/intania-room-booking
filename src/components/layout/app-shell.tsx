import type { ReactNode } from "react";
import type { NavItem } from "@/config/navigation";
import { DesktopCanvas } from "./desktop-canvas";
import { Logo } from "./logo";
import { SidebarNav } from "./sidebar-nav";

type AppShellProps = {
  subtitle?: string;
  navigation: NavItem[];
  children: ReactNode;
};

// Mobile-first: the sidebar becomes a scrolling top bar below lg (1024px). From
// lg up, DesktopCanvas renders this whole view at the fixed 1920px design width
// and scales it to fit (ADR 0003), so the sidebar is the design's 280px and the
// content inset its 64px, not viewport percentages. The desktop min height undoes
// the canvas scale, so the sidebar reaches the bottom of the window.
export function AppShell({ subtitle, navigation, children }: AppShellProps) {
  return (
    <DesktopCanvas>
      <div className="min-h-dvh lg:flex lg:min-h-[calc(100dvh/var(--canvas-scale,1))]">
        <aside className="space-y-3 bg-sidebar p-3 text-sidebar-foreground lg:w-70 lg:shrink-0 lg:space-y-6 lg:px-6 lg:pt-8 lg:pb-6 2xl:space-y-8 2xl:pt-12 2xl:pb-8">
          <div className="lg:space-y-5 lg:text-center 2xl:space-y-8">
            <Logo onDark className="hidden size-9 lg:mx-auto lg:block" />
            <div className="text-sm leading-6 font-medium">
              <p>Room Booking System</p>
              {subtitle ? <p>{subtitle}</p> : null}
            </div>
          </div>
          <hr className="hidden border-sidebar-foreground lg:block" />
          <SidebarNav items={navigation} />
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6 lg:px-16 2xl:py-8">
          {/* The designs lay content out in a 1500px block at 1920px wide. */}
          <div className="max-w-[1500px]">{children}</div>
        </main>
      </div>
    </DesktopCanvas>
  );
}
