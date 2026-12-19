"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, HelpCircle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  variant?: "default" | "danger";
  confirmLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  message,
  variant = "default",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loadingLabel = "Please wait…",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isDanger = variant === "danger";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={(e) => {
        if (isLoading) e.preventDefault();
      }}
      onClose={() => {
        if (open && !isLoading) onCancel();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-forest-950/10 bg-white p-0 text-forest-950 shadow-2xl backdrop:bg-forest-950/50 backdrop:backdrop-blur-[2px]"
    >
      <div className="relative p-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          aria-label="Close dialog"
          className="absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-lg text-ink-500 transition-colors hover:bg-forest-950/5 hover:text-forest-900 disabled:pointer-events-none disabled:opacity-50"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-full ${
              isDanger
                ? "bg-red-50 text-red-600"
                : "bg-forest-50 text-forest-800"
            }`}
          >
            {isDanger ? (
              <AlertTriangle className="size-5" />
            ) : (
              <HelpCircle className="size-5" />
            )}
          </div>

          <div className="space-y-1.5 pr-6">
            <h2
              id={titleId}
              className="font-heading text-lg leading-snug font-bold text-forest-950"
            >
              {title}
            </h2>
            <p id={messageId} className="text-sm leading-relaxed text-ink-500">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            variant={isDanger ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {isLoading ? loadingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
