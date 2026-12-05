import { cn } from "@/lib/utils";

type CalloutProps = {
  title?: string;
  tone?: "note" | "warning";
  children: React.ReactNode;
  className?: string;
};

export function Callout({
  title,
  tone = "note",
  children,
  className,
}: CalloutProps) {
  const label = title ?? (tone === "warning" ? "Warning" : "Note");

  return (
    <div
      className={cn(
        "not-prose my-5 rounded-[12px] border px-4 py-3",
        tone === "warning"
          ? "border-amber/25 bg-amber/[0.05]"
          : "border-info/25 bg-info/[0.05]",
        className
      )}
    >
      <div
        className={cn(
          "mb-1 font-mono text-[10px] uppercase tracking-[0.14em]",
          tone === "warning" ? "text-amber" : "text-info"
        )}
      >
        {label}
      </div>
      <div className="text-[13px] leading-relaxed text-fg-secondary">
        {children}
      </div>
    </div>
  );
}
