import Link from "next/link";
import { Grain } from "@/components/atmosphere/Grain";
import { NavPill } from "@/components/landing/NavPill";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { DocsMarkdown } from "./DocsMarkdown";
import { DocsMobileNav, DocsSidebar } from "./DocsSidebar";
import { getDocsNavItem, getDocsNeighbors } from "./docs-nav";

type DocsShellProps = {
  href: string;
  content: string;
};

export function DocsShell({ href, content }: DocsShellProps) {
  const page = getDocsNavItem(href);
  const { prev, next } = getDocsNeighbors(href);

  if (!page) {
    throw new Error(`Unknown docs page: ${href}`);
  }

  return (
    <main id="main" className="relative min-h-screen">
      <Grain />
      <NavPill />

      <div className="relative overflow-hidden border-b border-hairline">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(900px 420px at 20% -10%, rgba(255,99,99,0.12), transparent 60%), radial-gradient(700px 360px at 80% 0%, rgba(86,194,255,0.08), transparent 60%)",
          }}
        />
        <div className="mx-auto max-w-6xl px-6 pb-10 pt-32 sm:pt-36">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary">
            <span className="h-px w-6 bg-hairline-strong" />
            Docs
          </div>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-tertiary">
            {page.eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl text-balance text-[34px] font-semibold leading-[1.1] tracking-[0.004em] text-foreground sm:text-[42px]">
            {page.title}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[14px] leading-relaxed text-fg-secondary sm:text-[15px]">
            {page.description}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
        <DocsMobileNav />
        <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <DocsSidebar />
              <div className="mt-8 rounded-[14px] border border-hairline bg-card/40 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
                  Need the source?
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-fg-secondary">
                  Psynapse is open source. Browse the code and issues on GitHub.
                </p>
                <a
                  href="https://github.com/masralai/psynapse"
                  className="mt-3 inline-flex text-[12px] text-foreground underline decoration-hairline-strong underline-offset-4 transition-colors hover:decoration-coral"
                  target="_blank"
                  rel="noreferrer"
                >
                  View repository
                </a>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <article className="min-w-0">
              <DocsMarkdown content={content} />
            </article>

            <div className="mt-14 grid gap-3 border-t border-hairline pt-6 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={prev.href}
                  className="group rounded-[14px] border border-hairline bg-card/30 p-4 transition-colors hover:border-hairline-strong hover:bg-white/[0.02]"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
                    Previous
                  </div>
                  <div className="mt-2 text-[14px] font-medium text-foreground">
                    {prev.title}
                  </div>
                  <div className="mt-1 text-[12px] text-fg-secondary">
                    {prev.description}
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {next ? (
                <Link
                  href={next.href}
                  className="group rounded-[14px] border border-hairline bg-card/30 p-4 text-left transition-colors hover:border-hairline-strong hover:bg-white/[0.02] sm:text-right"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-tertiary">
                    Next
                  </div>
                  <div className="mt-2 text-[14px] font-medium text-foreground">
                    {next.title}
                  </div>
                  <div className="mt-1 text-[12px] text-fg-secondary">
                    {next.description}
                  </div>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
