"use client";

import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

interface AppCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Command palette for navigation and workspace actions.
 * Navigation commands route; workspace-action commands stay mock-wired for now.
 */
export function AppCommandPalette({ open, onOpenChange }: AppCommandPaletteProps) {
  const router = useRouter();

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
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/transformations"))}>Transformations</CommandItem>
        </CommandGroup>

        <CommandGroup heading="Sources">
          <CommandItem onSelect={() => run(() => go("/sources"))}>
            Add source
          </CommandItem>
          <CommandItem onSelect={() => run(() => go("/search"))}>
            Search sources
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Toggle source in context</CommandItem>
        </CommandGroup>

        <CommandGroup heading="Generate">
          <CommandItem onSelect={() => run(() => {})}>Ask the notebook</CommandItem>
          <CommandItem onSelect={() => run(() => {})}>
            Summarise notebook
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
          </CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Export notebook</CommandItem>
          <CommandItem onSelect={() => run(() => {})}>Re-index sources</CommandItem>
          <CommandItem onSelect={() => run(() => go("/notebook/demo"))}>Open demo notebook</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
