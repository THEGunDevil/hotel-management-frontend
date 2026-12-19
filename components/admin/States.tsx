"use client";

import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-forest-950/6 motion-reduce:animate-none ${className}`}
    />
  );
}

export function EmptyState({
  title,
  message,
  action,
  icon: Icon = Inbox,
}: {
  title: string;
  message?: string;
  action?: React.ReactNode;
  icon?: React.ElementType;
}) {
  return (
    <div className="admin-surface mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
        <Icon className="size-5" />
      </span>
      <div className="space-y-1">
        <p className="font-semibold text-forest-950">{title}</p>
        {message && <p className="text-sm text-ink-500">{message}</p>}
      </div>
      {action}
    </div>
  );
}

export function ErrorState({
  message = "Could not load this. Check your connection and try again.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="admin-surface mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-10 text-center"
    >
      <span className="grid size-12 place-items-center rounded-full bg-red-50 text-red-600">
        <AlertCircle className="size-5" />
      </span>
      <p className="text-sm font-medium text-forest-950">{message}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry ?? (() => window.location.reload())}
      >
        <RefreshCw className="size-3.5" />
        Try again
      </Button>
    </div>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 px-6 py-12 text-sm text-ink-500"
    >
      <Loader2 className="size-4 animate-spin" />
      {label}
    </div>
  );
}
