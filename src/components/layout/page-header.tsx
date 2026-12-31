import type { ComponentProps, ReactNode } from "react";
import { Bell } from "lucide-react";
import { AccountMenu } from "@/features/auth/components/account-menu";

type PageHeaderProps = {
  title: string;
  /** Shown in place of the title, which then is for screen readers only. */
  context?: string;
  /** Replaces the bell, for a page whose bell opens something. */
  bell?: ReactNode;
  /** Unread notifications. The badge is hidden at 0. */
  notificationCount?: number;
};

// designs/components/admin - Title/*.svg: page title on the left, bell and
// account on the right. The three exports differ only by the title.
export function PageHeader({
  title,
  context,
  bell,
  notificationCount = 0,
}: PageHeaderProps) {
  return (
    <header className="flex min-h-12 items-center justify-between gap-4">
      {context ? (
        <div className="min-w-0">
          <h1 className="sr-only">{title}</h1>
          <p className="text-sm leading-6 font-medium text-muted-foreground">
            {context}
          </p>
        </div>
      ) : (
        <h1 className="text-2xl font-bold text-primary md:text-3xl 2xl:text-4xl">
          {title}
        </h1>
      )}
      <div className="flex shrink-0 items-center gap-1 sm:gap-4">
        {bell ?? <BellButton count={notificationCount} />}
        <div aria-hidden className="hidden h-10 w-px bg-border sm:block" />
        <AccountMenu />
      </div>
    </header>
  );
}

/** Takes button props, so it can be a dialog trigger. */
export function BellButton({
  count = 0,
  ...props
}: ComponentProps<"button"> & { count?: number }) {
  return (
    <button
      type="button"
      aria-label={count > 0 ? `การแจ้งเตือน ${count} รายการ` : "การแจ้งเตือน"}
      className="relative grid size-11 place-items-center rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:size-8"
      {...props}
    >
      <Bell aria-hidden className="size-6 fill-current" />
      {count > 0 ? (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] leading-none text-primary-foreground"
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}
