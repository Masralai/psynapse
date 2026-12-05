"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { docsNav, docsNavItems } from "./docs-nav";

export function DocsSidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Documentation" className={cn("space-y-6", className)}>
      {docsNav.map((section) => (
        <div key={section.title}>
          <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary">
            {section.title}
          </p>
          <ul className="space-y-1">
            {section.items.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-[10px] border px-3 py-2 transition-colors",
                      active
                        ? "border-hairline-strong bg-white/[0.05] text-foreground"
                        : "border-transparent text-ash hover:border-hairline hover:bg-white/[0.02] hover:text-foreground"
                    )}
                  >
                    <span className="block text-[13px] font-medium">
                      {item.title}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function DocsMobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const active = docsNavItems.find((item) => item.href === pathname);

  return (
    <div className="mb-6 lg:hidden">
      <label
        htmlFor="docs-page-select"
        className="mb-2 block font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary"
      >
        Documentation
      </label>
      <div className="relative">
        <select
          id="docs-page-select"
          value={active?.href ?? "/docs"}
          onChange={(e) => {
            router.push(e.target.value);
          }}
          className="h-10 w-full appearance-none rounded-[10px] border border-hairline bg-obsidian px-3 pr-10 text-[13px] text-foreground outline-none focus:border-hairline-strong"
        >
          {docsNav.map((section) => (
            <optgroup key={section.title} label={section.title}>
              {section.items.map((item) => (
                <option key={item.href} value={item.href}>
                  {item.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-fg-tertiary">
          v
        </span>
      </div>
    </div>
  );
}
