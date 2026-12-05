import { cn } from "@/lib/utils";

interface AppPageProps {
  /** Mono eyebrow above the title. */
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right-aligned actions in the header. */
  actions?: React.ReactNode;
  children: React.ReactNode;
  /** Constrain the content column (default: wide). */
  width?: "wide" | "narrow";
  className?: string;
}

/**
 * Standard page composition inside the app shell: a bordered header with a
 * mono eyebrow, title, optional description + actions, then a scrolling body.
 * Mirrors the restrained register — flat surfaces, hairline rules, no parallax.
 */
export function AppPage({
  eyebrow,
  title,
  description,
  actions,
  children,
  width = "wide",
  className,
}: AppPageProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 flex-wrap items-end justify-between gap-3 border-b border-hairline px-5 py-4">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary">
            <span className="h-px w-5 bg-hairline-strong" />
            {eyebrow}
          </div>
          <h1 className="truncate text-lg font-semibold tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="mt-1 max-w-xl text-[13px] text-fg-tertiary">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {actions}
          </div>
        )}
      </header>

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto">
        <div
          className={cn(
            "mx-auto px-5 py-6",
            width === "narrow" ? "max-w-3xl" : "max-w-6xl",
            className
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
