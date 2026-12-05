export type DocsNavItem = {
  title: string;
  href: string;
  description: string;
  eyebrow: string;
};

export type DocsNavSection = {
  title: string;
  items: DocsNavItem[];
};

export const docsNav: DocsNavSection[] = [
  {
    title: "Start here",
    items: [
      {
        title: "Getting started",
        href: "/docs",
        description: "What Psynapse is and how to run it locally.",
        eyebrow: "Overview",
      },
      {
        title: "Self-hosting",
        href: "/docs/self-hosting",
        description: "Docker deployment, auth, upgrades, and operations.",
        eyebrow: "Deploy",
      },
      {
        title: "Configuration",
        href: "/docs/configuration",
        description: "Environment variables and runtime settings.",
        eyebrow: "Configure",
      },
    ],
  },
  {
    title: "Use Psynapse",
    items: [
      {
        title: "Models",
        href: "/docs/models",
        description: "Connect cloud or local model providers.",
        eyebrow: "Providers",
      },
      {
        title: "Using Psynapse",
        href: "/docs/using-psynapse",
        description: "Notebooks, sources, chat, search, and outputs.",
        eyebrow: "Workflow",
      },
    ],
  },
  {
    title: "Build",
    items: [
      {
        title: "Development",
        href: "/docs/development",
        description: "Local setup, project layout, tests, and API surface.",
        eyebrow: "Contribute",
      },
    ],
  },
];

export const docsNavItems = docsNav.flatMap((section) => section.items);

export function getDocsNavItem(href: string) {
  return docsNavItems.find((item) => item.href === href);
}

export function getDocsNeighbors(href: string) {
  const index = docsNavItems.findIndex((item) => item.href === href);
  return {
    prev: index > 0 ? docsNavItems[index - 1] : undefined,
    next:
      index >= 0 && index < docsNavItems.length - 1
        ? docsNavItems[index + 1]
        : undefined,
  };
}
