import { FileText, Globe, Youtube, AudioLines, StickyNote } from "lucide-react";
import type { SourceType } from "@/lib/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<
  SourceType,
  { icon: React.ElementType; label: string; cls: string }
> = {
  pdf: { icon: FileText, label: "PDF", cls: "text-type-pdf" },
  web: { icon: Globe, label: "Web", cls: "text-type-web" },
  youtube: { icon: Youtube, label: "YouTube", cls: "text-type-youtube" },
  audio: { icon: AudioLines, label: "Audio", cls: "text-type-audio" },
  note: { icon: StickyNote, label: "Note", cls: "text-type-note" },
};

export function SourceIcon({
  type,
  className,
}: {
  type: SourceType;
  className?: string;
}) {
  const { icon: Icon, cls } = CONFIG[type];
  return <Icon className={cn("size-4 shrink-0", cls, className)} aria-hidden />;
}

export function sourceTypeLabel(type: SourceType) {
  return CONFIG[type].label;
}
