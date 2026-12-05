"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FilePlus2,
  Search,
  FileText,
  ListChecks,
  Mic,
  Layers,
  Cpu,
  Settings,
  Download,
  RefreshCw,
  MessageSquare,
  Boxes,
  type LucideIcon,
} from "lucide-react";
import { SectionShell } from "@/components/atmosphere/SectionShell";
import { ColorField } from "@/components/atmosphere/ColorField";
import { BorderBeam } from "@/components/atmosphere/BorderBeam";
import { KeyboardGraphic } from "@/components/atmosphere/KeyboardGraphic";
import { Kbd } from "@/components/ui/kbd";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const DOCK: { id: string; label: string; icon: LucideIcon; caption: string; key: string }[] =
  [
    { id: "sources", label: "Sources", icon: Layers, caption: "Add, search and toggle sources in context", key: "1-1" },
    { id: "ask", label: "Ask", icon: MessageSquare, caption: "Ask across your notebook and get cited answers", key: "1-2" },
    { id: "studio", label: "Studio", icon: Boxes, caption: "Generate summaries, guides, FAQs, audio", key: "1-3" },
    { id: "search", label: "Search", icon: Search, caption: "Full-text search across every indexed chunk", key: "1-4" },
    { id: "models", label: "Models", icon: Cpu, caption: "Switch the active model in one keystroke", key: "1-5" },
  ];

const COMMANDS: Record<string, { icon: LucideIcon; label: string; hint?: string }[]> = {
  sources: [
    { icon: FilePlus2, label: "Add source", hint: "⌘ N" },
    { icon: Search, label: "Search sources", hint: "⌘ F" },
    { icon: Layers, label: "Toggle source in context" },
  ],
  ask: [
    { icon: FileText, label: "Ask a question", hint: "⌘ ↵" },
    { icon: MessageSquare, label: "Summarise notebook" },
    { icon: RefreshCw, label: "Re-ask last question" },
  ],
  studio: [
    { icon: ListChecks, label: "Generate study guide" },
    { icon: ListChecks, label: "Generate FAQ" },
    { icon: Mic, label: "Generate audio overview" },
  ],
  search: [
    { icon: Search, label: "Search all notebooks", hint: "⌘ ⇧ F" },
    { icon: Layers, label: "Search within this source" },
  ],
  models: [
    { icon: Cpu, label: "Switch model", hint: "⌘ M" },
    { icon: Settings, label: "Open settings", hint: "⌘ ," },
    { icon: Download, label: "Export notebook" },
  ],
};

const QUERIES: Record<string, string> = {
  sources: "source",
  ask: "summ",
  studio: "guide",
  search: "search",
  models: "model",
};

export function CommandPaletteDemo() {
  const reduced = usePrefersReducedMotion();
  const [dockIndex, setDockIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [userTook, setUserTook] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useRef(true);

  const dock = DOCK[dockIndex];
  const commands = COMMANDS[dock.id];
  const target = QUERIES[dock.id];
  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selected = filtered[active] ?? filtered[0];

  useEffect(() => {
    if (reduced || userTook) return;
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);

    let char = 0;
    let phase: "type" | "hold" | "clear" = "type";
    let cancelled = false;
    let t: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (cancelled) return;
      if (!inView.current) {
        t = setTimeout(tick, 400);
        return;
      }
      if (phase === "type") {
        char++;
        setQuery(target.slice(0, char));
        setActive(0);
        if (char >= target.length) {
          phase = "hold";
          char = 0;
          t = setTimeout(tick, 1500);
          return;
        }
        t = setTimeout(tick, 90);
      } else if (phase === "hold") {
        phase = "clear";
        t = setTimeout(tick, 300);
      } else {
        setQuery("");
        setDockIndex((i) => (i + 1) % DOCK.length);
        phase = "type";
        t = setTimeout(tick, 600);
      }
    };
    t = setTimeout(tick, 1100);
    return () => {
      cancelled = true;
      io.disconnect();
      clearTimeout(t);
    };
  }, [reduced, userTook, dockIndex, target]);

  useEffect(() => {
    if (reduced || userTook || filtered.length < 2) return;
    const id = setInterval(() => setActive((a) => (a + 1) % filtered.length), 1000);
    return () => clearInterval(id);
  }, [filtered.length, reduced, userTook]);

  const litKeys = new Set([dock.key, "2-1", "2-2"]);

  return (
    <section id="features" className="relative overflow-hidden">
      <ColorField tone="neutral" />
      <SectionShell
        label="Command palette"
        title="Take shortcuts,"
        titleDim="not detours."
        copy="Every action is one keystroke away. The palette previews before you commit, and the dock switches what you are working on."
        align="center"
      >
        <div
          ref={containerRef}
          onMouseEnter={() => setUserTook(true)}
          className="relative mx-auto max-w-3xl"
        >
          {/* faint keyboard behind the dock */}
          <KeyboardGraphic
            className="absolute inset-x-0 -bottom-10 top-1/2 -z-[1]"
            litKeys={litKeys}
            opacity={0.07}
          />

          <div className="relative overflow-hidden rounded-panel border border-hairline-strong bg-background/90 shadow-pop backdrop-blur">
            <BorderBeam duration={6} color="rgba(255,99,99,0.7)" radius="18px" />

            <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
              <Search className="size-4 text-fg-tertiary" />
              <div className="flex-1 font-mono text-sm">
                {query ? (
                  <span className="text-foreground">{query}</span>
                ) : (
                  <span className="text-fg-tertiary">
                    {reduced ? target : "Type a command…"}
                  </span>
                )}
                <span className="ml-px inline-block h-4 w-px animate-pulse bg-coral align-middle" />
              </div>
              <Kbd>esc</Kbd>
            </div>

            <div className="grid md:grid-cols-[1.1fr_1fr]">
              <div className="border-b border-hairline md:border-b-0 md:border-r">
                <ul className="max-h-[230px] overflow-hidden p-2">
                  {filtered.map((c, i) => (
                    <li
                      key={c.label}
                      className={
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors " +
                        (i === active
                          ? "bg-white/[0.06] text-foreground"
                          : "text-fg-secondary")
                      }
                    >
                      <c.icon className="size-4 shrink-0 text-fg-tertiary" />
                      <span className="truncate">{c.label}</span>
                      {c.hint && (
                        <span className="ml-auto font-mono text-[10px] text-fg-tertiary">
                          {c.hint}
                        </span>
                      )}
                    </li>
                  ))}
                  {filtered.length === 0 && (
                    <li className="px-3 py-6 text-center text-sm text-fg-tertiary">
                      No commands match.
                    </li>
                  )}
                </ul>
              </div>
              <div className="flex min-h-[190px] flex-col p-5">
                <AnimatePresence mode="wait">
                  {selected && (
                    <motion.div
                      key={selected.label}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="grid size-8 place-items-center rounded-md bg-coral/15 text-coral">
                          <selected.icon className="size-4" />
                        </span>
                        <div>
                          <div className="text-sm font-medium">{selected.label}</div>
                          <div className="font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
                            {dock.label}
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-[13px] leading-relaxed text-fg-secondary">
                        {dock.caption}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="mt-auto flex items-center gap-3 border-t border-hairline pt-3 font-mono text-[10px] text-fg-tertiary">
                  <span className="flex items-center gap-1">
                    <Kbd>↵</Kbd> run
                  </span>
                  <span className="flex items-center gap-1">
                    <Kbd>↑</Kbd>
                    <Kbd>↓</Kbd> move
                  </span>
                  <span className="ml-auto flex items-center gap-1">
                    Actions <Kbd>⌘K</Kbd>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* dock */}
          <div className="relative mt-5 flex justify-center">
            <div className="flex items-center gap-1 rounded-full border border-hairline-strong bg-surface-raised/80 p-1.5 backdrop-blur">
              {DOCK.map((d, i) => (
                <button
                  key={d.id}
                  onMouseEnter={() => setDockIndex(i)}
                  onClick={() => setDockIndex(i)}
                  className="relative grid size-9 place-items-center rounded-full transition-colors"
                  aria-label={d.label}
                  aria-pressed={i === dockIndex}
                >
                  {i === dockIndex && (
                    <motion.span
                      layoutId="dock-active"
                      className="absolute inset-0 rounded-full bg-white/10"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                  <d.icon
                    className={
                      "relative size-4 " +
                      (i === dockIndex ? "text-foreground" : "text-fg-tertiary")
                    }
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 text-center font-mono text-[11px] text-fg-tertiary">
            {dock.caption}
          </div>
        </div>
      </SectionShell>
    </section>
  );
}
