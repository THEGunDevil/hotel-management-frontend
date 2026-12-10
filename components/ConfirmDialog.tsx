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
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-stone-200 bg-white p-0 text-stone-900 shadow-xl backdrop:bg-stone-950/50 backdrop:backdrop-blur-xs"
    >
      <div className="relative p-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          aria-label="Close dialog"
          className="absolute right-4 top-4 rounded-md p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700 disabled:pointer-events-none disabled:opacity-50"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
              isDanger
                ? "bg-red-100 text-red-600"
                : "bg-emerald-100 text-emerald-900"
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
              className="text-lg font-semibold leading-snug text-stone-900"
            >
              {title}
            </h2>
            <p
              id={messageId}
              className="text-sm leading-relaxed text-stone-600"
            >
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
            className="border-stone-300 text-stone-700 hover:bg-stone-100"
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={
              isDanger
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-emerald-900 text-white hover:bg-emerald-800"
            }
          >
            {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
            {isLoading ? loadingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}