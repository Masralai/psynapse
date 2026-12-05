"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Transformation } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useCreateTransformation,
  useUpdateTransformation,
} from "@/lib/hooks/use-workspace";

interface TransformationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transformation?: Transformation | null;
}

export function TransformationDialog({
  open,
  onOpenChange,
  transformation,
}: TransformationDialogProps) {
  const create = useCreateTransformation();
  const update = useUpdateTransformation();
  const editing = !!transformation;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [applyDefault, setApplyDefault] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(transformation?.title ?? "");
    setDescription(transformation?.description ?? "");
    setPrompt(transformation?.prompt ?? "");
    setApplyDefault(transformation?.applyDefault ?? false);
  }, [open, transformation]);

  const pending = create.isPending || update.isPending;
  const valid = title.trim() && prompt.trim();

  const submit = async () => {
    if (!valid) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      prompt: prompt.trim(),
      applyDefault,
    };
    if (editing && transformation) {
      await update.mutateAsync({
        id: transformation.id,
        patch: { ...payload, name: transformation.name },
      });
    } else {
      await create.mutateAsync({
        ...payload,
        name: title.trim().toLowerCase().replace(/\s+/g, "_"),
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-tertiary">
            {editing ? "Edit prompt" : "New prompt"}
          </div>
          <DialogTitle>
            {editing ? "Edit transformation" : "Create transformation"}
          </DialogTitle>
          <DialogDescription>
            A reusable instruction you can run over any source.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="space-y-3.5"
        >
          <div className="space-y-1.5">
            <Label className="font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
              Title
            </Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Key points"
              autoComplete="off"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
              Description
            </Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this produces"
              autoComplete="off"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
              Prompt
            </Label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Extract the load-bearing facts…"
              rows={5}
              className="font-mono text-[12px]"
            />
          </div>

          <label className="flex items-center gap-2 text-[12px] text-fg-secondary">
            <Checkbox
              checked={applyDefault}
              onCheckedChange={(v) => setApplyDefault(v === true)}
            />
            Run on every new source
          </label>

          <DialogFooter className="gap-2 pt-1 sm:gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!valid || pending}>
              {pending && <Loader2 className="size-4 animate-spin" />}
              {editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
