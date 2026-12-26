import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The white card each part of the form sits in. */
export function Panel({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "space-y-4 rounded-lg border bg-card p-4 md:p-6",
        className,
      )}
    >
      {title ? (
        <div>
          <h2 className="text-xl font-semibold text-strong">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
