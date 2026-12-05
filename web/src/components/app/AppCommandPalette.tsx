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
 * The hero interaction: ⌘/Ctrl+K. Raycast-style list + preview on the right.
 * Commands map to workspace actions (wired to mock handlers for now).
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

  const run = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} className="max-w-xl">
      <CommandInput placeholder="Type a command or search sources…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Sources">
          <CommandItem onSelect={() => run(() => {})}>
            <FilePlus2 /> Add source
            <CommandShortcut>
              <Kbd>⌘N</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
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
          <CommandItem onSelect={() => run(() => router.push("/settings"))}>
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
          <CommandItem onSelect={() => run(() => router.push("/notebook/neuro"))}>
            <ArrowRight /> Switch notebook
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
