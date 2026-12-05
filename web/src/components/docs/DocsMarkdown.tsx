import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";
import { cn } from "@/lib/utils";

function flattenText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flattenText).join("");
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: React.ReactNode } }).props;
    return flattenText(props?.children);
  }
  return "";
}

const components: Components = {
  h2({ children }) {
    return (
      <h2 className="mt-10 mb-3 scroll-mt-28 text-[20px] font-medium tracking-[0.004em] text-foreground first:mt-0">
        {children}
      </h2>
    );
  },
  h3({ children }) {
    return (
      <h3 className="mt-8 mb-2 scroll-mt-28 text-[15px] font-medium text-foreground">
        {children}
      </h3>
    );
  },
  p({ children }) {
    return (
      <p className="my-4 text-[14px] leading-[1.75] text-fg-secondary">
        {children}
      </p>
    );
  },
  ul({ children }) {
    return (
      <ul className="my-4 space-y-2 pl-5 text-[14px] leading-[1.75] text-fg-secondary marker:text-fg-tertiary list-disc">
        {children}
      </ul>
    );
  },
  ol({ children }) {
    return (
      <ol className="my-4 space-y-2 pl-5 text-[14px] leading-[1.75] text-fg-secondary marker:text-fg-tertiary list-decimal">
        {children}
      </ol>
    );
  },
  li({ children }) {
    return <li className="pl-1">{children}</li>;
  },
  a({ href, children }) {
    const url = href ?? "#";
    const external = url.startsWith("http");
    const className =
      "text-foreground underline decoration-hairline-strong underline-offset-4 transition-colors hover:decoration-coral";
    if (external) {
      return (
        <a href={url} className={className} target="_blank" rel="noreferrer">
          {children}
        </a>
      );
    }
    return (
      <Link href={url} className={className}>
        {children}
      </Link>
    );
  },
  strong({ children }) {
    return <strong className="font-medium text-foreground">{children}</strong>;
  },
  hr() {
    return <hr className="my-8 border-hairline" />;
  },
  blockquote({ children }) {
    const text = flattenText(children).trim();
    const warning = /^warning\s*:/i.test(text);
    const note = /^note\s*:/i.test(text);
    if (warning || note) {
      const cleaned = text.replace(/^(warning|note)\s*:\s*/i, "");
      return <Callout tone={warning ? "warning" : "note"}>{cleaned}</Callout>;
    }
    return (
      <blockquote className="my-5 border-l-2 border-hairline-strong pl-4 text-[14px] leading-[1.75] text-fg-secondary">
        {children}
      </blockquote>
    );
  },
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className ?? "");
    const code = String(children).replace(/\n$/, "");
    const isBlock = Boolean(match) || code.includes("\n");

    if (isBlock) {
      return <CodeBlock code={code} language={match?.[1] ?? "text"} />;
    }

    return (
      <code
        className={cn(
          "rounded-md border border-hairline bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.88em] text-foreground",
          className
        )}
        {...props}
      >
        {children}
      </code>
    );
  },
  pre({ children }) {
    return <>{children}</>;
  },
  table({ children }) {
    return (
      <div className="not-prose my-6 overflow-x-auto rounded-lg border border-hairline">
        <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
          {children}
        </table>
      </div>
    );
  },
  thead({ children }) {
    return (
      <thead className="bg-white/[0.03] text-fg-secondary">{children}</thead>
    );
  },
  tbody({ children }) {
    return <tbody className="divide-y divide-hairline">{children}</tbody>;
  },
  tr({ children }) {
    return <tr className="align-top">{children}</tr>;
  },
  th({ children }) {
    return (
      <th className="px-3 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-fg-tertiary">
        {children}
      </th>
    );
  },
  td({ children }) {
    return (
      <td className="px-3 py-2.5 leading-relaxed text-fg-secondary">
        {children}
      </td>
    );
  },
};

export function DocsMarkdown({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn("docs-markdown", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
