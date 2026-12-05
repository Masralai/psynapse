"use client";

import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Notebook } from "@/lib/types";
import { useDeleteNotebook } from "@/lib/hooks/use-workspace";

export function DeleteNotebookDialog({
  notebook,
  open,
  onOpenChange,
}: {
  notebook: Notebook | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const deleteNotebook = useDeleteNotebook();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Trash2 className="size-4 text-destructive" />
            Delete notebook
          </AlertDialogTitle>
          <AlertDialogDescription>
            <span className="font-medium text-foreground">
              {notebook?.name}
            </span>{" "}
            and its notes will be deleted. Sources stay in your library.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-white hover:bg-destructive/90"
            disabled={deleteNotebook.isPending}
            onClick={async (e) => {
              e.preventDefault();
              if (!notebook) return;
              await deleteNotebook.mutateAsync(notebook.id);
              onOpenChange(false);
            }}
          >
            {deleteNotebook.isPending && (
              <Loader2 className="size-4 animate-spin" />
            )}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
