import { Github, Star } from "lucide-react";

const REPO = "https://github.com/masralai/psynapse";
const DOCS = `${REPO}/tree/main/docs`;

/**
 * Footer, matched to the reference (pages 14-15): six link columns over the
 * rising ribbon, hairline separators, mono microcopy. PSYNAPSE has no
 * newsletter or community accounts, so the bottom band is a real
 * star/watch row instead of an email capture.
 */
const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Notebooks", href: "/notebooks" },
      { label: "Sources", href: "/sources" },
      { label: "Search", href: "/search" },
      { label: "Transformations", href: "/transformations" },
    ],
  },
  {
    title: "Core features",
    links: [
      { label: "Citations", href: DOCS },
      { label: "Chat", href: DOCS },
      { label: "Models", href: DOCS },
      { label: "Content settings", href: DOCS },
    ],
  },
  {
    title: "Ingestion",
    links: [
      { label: "PDF", href: DOCS },
      { label: "Web pages", href: DOCS },
      { label: "YouTube", href: DOCS },
      { label: "Audio", href: DOCS },
    ],
  },
  {
    title: "Deploy",
    links: [
      { label: "Docker Compose", href: REPO },
      { label: "Environment reference", href: DOCS },
      { label: "EasyPanel", href: REPO },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: DOCS },
      { label: "API", href: `${REPO}/tree/main/api` },
      { label: "Discussions", href: `${REPO}/discussions` },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", href: REPO },
      { label: "Issues", href: `${REPO}/issues` },
      { label: "MIT licence", href: `${REPO}/blob/main/LICENSE` },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer data-section="footer" data-ready="true" className="relative">
      <div aria-hidden className="h-px w-full bg-hairline" />

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-3 lg:grid-cols-6">
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <div className="mb-3 text-[12px] font-medium text-foreground">
              {col.title}
            </div>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="text-[12px] text-ash transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[13px] font-medium text-foreground">
              Watch the repo.
            </p>
            <p className="mt-0.5 max-w-sm text-[12px] leading-relaxed text-fg-tertiary">
              Get release notes and new features in your GitHub notifications.
              No account, no email, no spam.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-mist px-4 text-[13px] font-medium text-iron transition-colors hover:bg-white"
            >
              <Star className="size-3.5" />
              Star on GitHub
            </a>
            <a
              href={`${REPO}/watchers`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-hairline px-4 text-[13px] text-ash transition-colors hover:text-foreground"
            >
              <Github className="size-3.5" />
              Watch
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 font-mono text-[11px] text-fg-tertiary sm:flex-row">
          <span>© {new Date().getFullYear()} PSYNAPSE</span>
          <span className="flex items-center gap-2">
            <span>Open source</span>
            <span aria-hidden>·</span>
            <span>MIT</span>
            <span aria-hidden>·</span>
            <span>Self-hosted</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
