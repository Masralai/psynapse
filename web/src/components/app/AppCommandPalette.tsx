"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FilePlus2,
  Search,
  FileText,
  ListChecks,
  HelpCircle,
  Clock,
  Mic,
  Layers,
  Cpu,
  Settings,
  Download,
  RefreshCw,
  ArrowRight,
  BookOpen,
  Wand2,
  Sparkles,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";

interface AppCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * The hero interaction: ⌘/Ctrl+K. Raycast-style command list. Navigation
 * commands route; the workspace-action commands stay mock-wired for now.
 */
export function AppCommandPalette({ open, onOpenChange }: AppCommandPaletteProps) {
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (href: string) => {
    router.push(href);
    onOpenChange(false);
  };
  const run = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} className="max-w-xl">
      <CommandInput placeholder="Type a command or search sources…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>

        <CommandGroup heading="Navigate">
          <CommandItem onSelect={() => run(() => go("/notebooks"))}>
            <BookOpen /> Notebooks
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/sources"))}>
            <FileText /> Sources library
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/search"))}>
            <Search /> Ask & Search
            <CommandShortcut>
              <Kbd>⌘/</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/transformations"))}>
            <Wand2 /> Transformations
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Sources">
          <CommandItem onSelect={() => run(() => go("/sources"))}>
            <FilePlus2 /> Add source
            <CommandShortcut>
              <Kbd>⌘N</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/search"))}>
            <Search /> Search sources
            <CommandShortcut>
              <Kbd>⌘F</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <Layers /> Toggle source in context
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Generate">
          <CommandItem onSelect={() => run(() => {})}>
            <Sparkles /> Ask the notebook
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <FileText /> Summarise notebook
            <CommandShortcut>
              <Kbd>⌘⇧S</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <ListChecks /> Generate study guide
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <HelpCircle /> Generate FAQ
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <Clock /> Generate timeline
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <Mic /> Generate audio overview
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Workspace">
          <CommandItem onSelect={() => run(() => {})}>
            <Cpu /> Switch model
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/settings"))}>
            <Settings /> Open settings
            <CommandShortcut>
              <Kbd>⌘,</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <Download /> Export notebook
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            <RefreshCw /> Re-index sources
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/notebook/neuro"))}>
            <ArrowRight /> Switch notebook
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
