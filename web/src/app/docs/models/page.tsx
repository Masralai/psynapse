import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/DocsShell";
import { content, meta } from "@/content/docs/models";

export const metadata: Metadata = {
  title: `${meta.title} | Psynapse Docs`,
  description: meta.description,
};

export default function ModelsDocsPage() {
  return <DocsShell href="/docs/models" content={content} />;
}
