"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, Download, Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadCsv, type Params } from "@/lib/http";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState, ErrorState, LoadingBlock } from "./States";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  sortable?: boolean;
  sortKey?: string;
  className?: string;
  defaultHidden?: boolean;
};

export type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
  error?: unknown;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
  // Server-side sorting and pagination
  sort?: string;
  onSortChange?: (sort: string) => void;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  exportPath?: string;
  exportParams?: Params;
  csvName?: string;
  onRowClick?: (row: T) => void;
  toolbar?: React.ReactNode;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  emptyTitle = "Nothing here yet",
  emptyMessage = "Records will appear here when they are added.",
  emptyAction,
  sort,
  onSortChange,
  page = 1,
  pageSize = 10,
  total,
  onPageChange,
  exportPath,
  exportParams,
  csvName = "export.csv",
  onRowClick,
  toolbar,
}: DataTableProps<T>) {
  const [hidden, setHidden] = useState<Set<string>>(
    () => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key)),
  );
  const [showColumns, setShowColumns] = useState(false);
  const visible = useMemo(
    () => columns.filter((c) => !hidden.has(c.key)),
    [columns, hidden],
  );

  const [exporting, setExporting] = useState<"all" | "page" | null>(null);
  const [showExport, setShowExport] = useState(false);
  const exportCsv = async (scope: "all" | "page") => {
    if (!exportPath) return;
    setShowExport(false);
    setExporting(scope);
    try {
      const params =
        scope === "page"
          ? { ...exportParams, scope: "page", page, page_size: pageSize }
          : { ...exportParams, scope: "all" };
      await downloadCsv(exportPath, params, csvName);
      toast.success(
        scope === "page"
          ? "Current page downloaded as CSV."
          : "All matching rows downloaded as CSV.",
      );
    } catch (e) {
      toast.error((e as Error).message || "Could not export the data.");
    } finally {
      setExporting(null);
    }
  };

  const toggleSort = (c: Column<T>) => {
    if (!onSortChange || !c.sortable) return;
    const key = c.sortKey ?? c.key;
    onSortChange(sort === `${key}:asc` ? `${key}:desc` : `${key}:asc`);
  };
  const [sortKey, sortDir] = (sort ?? "").split(":");
  const totalPages = Math.max(1, Math.ceil((total ?? rows.length) / pageSize));

  if (error) return <ErrorState message={(error as Error)?.message} />;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => setShowColumns((v) => !v)}
            >
              <Eye className="size-3.5" />
              Columns
            </Button>
            {showColumns && (
              <div className="absolute right-0 z-20 mt-1 w-48 space-y-1 rounded-xl border border-forest-950/10 bg-white p-2 shadow-xl">
                {columns.map((c) => (
                  <label
                    key={c.key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-sand-50"
                  >
                    <input
                      type="checkbox"
                      checked={!hidden.has(c.key)}
                      onChange={() =>
                        setHidden((prev) => {
                          const next = new Set(prev);
                          if (next.has(c.key)) next.delete(c.key);
                          else next.add(c.key);
                          return next;
                        })
                      }
                    />
                    {c.header}
                  </label>
                ))}
              </div>
            )}
          </div>
          {exportPath && (
            <div className="relative">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9"
                onClick={() => setShowExport((v) => !v)}
                disabled={!!exporting || (total ?? rows.length) === 0}
              >
                {exporting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Download className="size-3.5" />
                )}
                {exporting ? "Exporting..." : "Export CSV"}
                <ChevronDown className="size-3.5" />
              </Button>
              {showExport && (
                <div className="absolute right-0 z-20 mt-1 w-60 space-y-1 rounded-xl border border-forest-950/10 bg-white p-2 shadow-xl">
                  <button
                    type="button"
                    onClick={() => exportCsv("all")}
                    disabled={(total ?? rows.length) === 0}
                    className="block w-full rounded-lg px-2 py-1.5 text-left text-xs hover:bg-sand-50 disabled:opacity-50"
                  >
                    <span className="block font-semibold text-forest-950">
                      All matching rows
                    </span>
                    <span className="text-ink-500">
                      Every row that matches the filters ({(total ?? rows.length).toLocaleString()})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportCsv("page")}
                    disabled={rows.length === 0}
                    className="block w-full rounded-lg px-2 py-1.5 text-left text-xs hover:bg-sand-50 disabled:opacity-50"
                  >
                    <span className="block font-semibold text-forest-950">
                      Current page only
                    </span>
                    <span className="text-ink-500">
                      Rows shown on this page ({rows.length})
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="admin-surface p-4">
          <LoadingBlock />
        </div>
      ) : rows.length === 0 ? (
        <EmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="admin-surface hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  {visible.map((c) => (
                    <TableHead key={c.key} className={c.className}>
                      {c.sortable && onSortChange ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(c)}
                          className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-forest-950"
                        >
                          {c.header}
                          {sortKey === (c.sortKey ?? c.key) &&
                            (sortDir === "asc" ? (
                              <ArrowUp className="size-3" />
                            ) : (
                              <ArrowDown className="size-3" />
                            ))}
                        </button>
                      ) : (
                        c.header
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow
                    key={rowKey(r)}
                    onClick={onRowClick ? () => onRowClick(r) : undefined}
                    className={onRowClick ? "cursor-pointer" : undefined}
                  >
                    {visible.map((c) => (
                      <TableCell key={c.key} className={c.className}>
                        {c.render(r)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile stacked cards */}
          <div className="grid gap-3 md:hidden">
            {rows.map((r) => (
              <article
                key={rowKey(r)}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                className="admin-surface space-y-2 p-4 text-sm"
              >
                {visible.map((c) => (
                  <div
                    key={c.key}
                    className="flex items-start justify-between gap-3 border-b border-forest-950/5 pb-1.5 last:border-0 last:pb-0"
                  >
                    <span className="shrink-0 text-xs font-semibold text-ink-500">
                      {c.header}
                    </span>
                    <span className="min-w-0 text-right">{c.render(r)}</span>
                  </div>
                ))}
              </article>
            ))}
          </div>
        </>
      )}

      {total !== undefined && totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-between gap-3 text-xs text-ink-500">
          <span>
            Page {page} of {totalPages} · {total} total
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="size-3.5" />
              Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
