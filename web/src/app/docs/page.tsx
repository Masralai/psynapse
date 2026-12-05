import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/DocsShell";
import { content, meta } from "@/content/docs/getting-started";

export const metadata: Metadata = {
  title: `${meta.title} | Psynapse Docs`,
  description: meta.description,
};

export default function DocsPage() {
  return <DocsShell href="/docs" content={content} />;
}
