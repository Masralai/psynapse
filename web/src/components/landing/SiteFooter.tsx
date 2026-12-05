import Link from "next/link";

const COLUMNS = [
  {
    title: "Project",
    links: ["Docs", "Quickstart"],
  },
  {
    title: "Community",
    links: ["GitHub"],
  },
  {
    title: "Resources",
    links: ["API reference", "Self-hosting guide", "FAQ"],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative">
      {/* animated gradient hairline along the top edge */}
      <div aria-hidden className="relative h-px w-full edge-gradient" />
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="text-sm font-semibold tracking-tight">PSYNAPSE</div>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-fg-tertiary">
            Open-source RAG workspace. Your sources, your answers, cited.
            Self-hostable.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary">
              {col.title}
            </div>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l}>
                  <Link
                    href="#"
                    className="text-[13px] text-fg-secondary transition-colors hover:text-foreground"
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 font-mono text-[11px] text-fg-tertiary sm:flex-row">
          <span>© {new Date().getFullYear()} PSYNAPSE</span>
        </div>
      </div>
    </footer>
  );
}
