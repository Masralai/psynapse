import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/DocsShell";
import { content, meta } from "@/content/docs/configuration";

export const metadata: Metadata = {
  title: `${meta.title} | Psynapse Docs`,
  description: meta.description,
};

export default function ConfigurationDocsPage() {
  return <DocsShell href="/docs/configuration" content={content} />;
}
