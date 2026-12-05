"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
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
          <CommandItem onSelect={() => run(() => go("/notebooks"))}>Notebooks</CommandItem>
          <CommandItem onSelect={() => run(() => go("/sources"))}>Sources library</CommandItem>
          <CommandItem onSelect={() => run(() => go("/search"))}>
            Ask &amp; Search
            <CommandShortcut>
              <Kbd>⌘/</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/transformations"))}>Transformations</CommandItem>
        </CommandGroup>

        <CommandGroup heading="Sources">
          <CommandItem onSelect={() => run(() => go("/sources"))}>
            Add source
            <CommandShortcut>
              <Kbd>⌘N</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/search"))}>
            Search sources
            <CommandShortcut>
              <Kbd>⌘F</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Toggle source in context</CommandItem>
        </CommandGroup>

        <CommandGroup heading="Generate">
          <CommandItem onSelect={() => run(() => {})}>Ask the notebook</CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            Summarise notebook
            <CommandShortcut>
              <Kbd>⌘⇧S</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Generate study guide</CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Generate FAQ</CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Generate timeline</CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Generate audio overview</CommandItem>
        </CommandGroup>

        <CommandGroup heading="Workspace">
          <CommandItem onSelect={() => run(() => {})}>Switch model</CommandItem>
          <CommandItem onSelect={() => run(() => go("/settings"))}>
            Open settings
            <CommandShortcut>
              <Kbd>⌘,</Kbd>
            </CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Export notebook</CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Re-index sources</CommandItem>
          <CommandItem onSelect={() => run(() => go("/notebook/neuro"))}>Switch notebook</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
