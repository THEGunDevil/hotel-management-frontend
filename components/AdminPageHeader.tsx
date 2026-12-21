"use client";

import type { ReactNode } from "react";
import { useAdminLang } from "@/lib/adminI18n";

/** Shared heading block for every admin page. */
export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  const { t } = useAdminLang();
  return (
    <header className="flex flex-col gap-4 border-b border-forest-950/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-1">
        {eyebrow && (
          <p className="text-[0.68rem] font-bold tracking-[0.2em] text-clay-600 uppercase">
            {t(eyebrow)}
          </p>
        )}
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-forest-950 sm:text-[1.75rem]">
          {t(title)}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-ink-500">
            {t(description)}
          </p>
        )}
      </div>
      {actions && (
        <div className="admin-page-actions flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end [&>*]:min-h-10">
          {actions}
        </div>
      )}
    </header>
  );
}
