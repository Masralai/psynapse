import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/DocsShell";
import { content, meta } from "@/content/docs/using-psynapse";

export const metadata: Metadata = {
  title: `${meta.title} | Psynapse Docs`,
  description: meta.description,
};

export default function UsingPsynapseDocsPage() {
  return <DocsShell href="/docs/using-psynapse" content={content} />;
}
