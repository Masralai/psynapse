import Link from "next/link";

const REPO = "https://github.com/masralai/psynapse";

const LINKS = [
  { label: "Docs", href: "/docs" },
  { label: "GitHub", href: REPO },
  { label: "Issues", href: `${REPO}/issues` },
];

export function SiteFooter() {
  return (
    <footer data-section="footer" data-ready="true" className="relative">
      <div aria-hidden className="h-px w-full bg-hairline" />
      <div className="mx-auto flex max-w-6xl items-center justify-center px-6 py-10">
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
        >
          {LINKS.map((link) => {
            const external = link.href.startsWith("http");
            const className =
              "text-[13px] text-ash transition-colors hover:text-foreground";
            if (external) {
              return (
                <a key={link.label} href={link.href} className={className}>
                  {link.label}
                </a>
              );
            }
            return (
              <Link key={link.label} href={link.href} className={className}>
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
