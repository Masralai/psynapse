import type { Metadata } from "next";
import { DocsShell } from "@/components/docs/DocsShell";
import { content, meta } from "@/content/docs/self-hosting";

export const metadata: Metadata = {
  title: `${meta.title} | Psynapse Docs`,
  description: meta.description,
};

export default function SelfHostingDocsPage() {
  return <DocsShell href="/docs/self-hosting" content={content} />;
}
