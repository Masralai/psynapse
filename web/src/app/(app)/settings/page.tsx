"use client";

import Link from "next/link";
import { ArrowLeft, Settings as SettingsIcon } from "lucide-react";
import { SettingsPanel } from "@/components/app/SettingsPanel";

export default function SettingsPage() {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-hairline px-4">
        <Link
          href="/notebook/demo"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] text-fg-secondary hover:bg-white/5 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Workspace
        </Link>
        <span className="text-fg-tertiary">/</span>
        <span className="flex items-center gap-1.5 text-[13px] font-medium">
          <SettingsIcon className="size-4" />
          Settings
        </span>
      </header>

      <div className="scrollbar-slim flex-1 overflow-y-auto">
        <SettingsPanel />
      </div>
    </div>
  );
}
