"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScrollText, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { DateRangePicker } from "@/components/admin/DateRangePicker";
import { FilterBar } from "@/components/admin/FilterBar";
import type { AuditLogRow } from "@/lib/adminApi";
import { fetchCurrentUser } from "@/lib/authApi";
import { isAdmin } from "@/lib/permissions";
import { useAuditLogs } from "@/lib/queries";
import { formatDateLabel } from "@/lib/helpers";
import { useAdminLang } from "@/lib/adminI18n";
import { translateAuditSummary, translateBangla } from "@/lib/translate";

const PAGE_SIZE = 15;

const ENTITY_TYPES = [
  { value: "all", label: "All areas" },
  { value: "booking", label: "Bookings" },
  { value: "payment", label: "Payments" },
  { value: "user", label: "Users & staff" },
  { value: "room", label: "Rooms" },
  { value: "guest", label: "Guests" },
  { value: "settings", label: "Settings" },
];

function prettyAction(action: string) {
  return action
    .split(".")
    .map((p) => p.replace(/_/g, " "))
    .join(" · ");
}

export default function AuditPage() {
  const { lang, t } = useAdminLang();
  const { data: me, isLoading: meLoading } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const admin = isAdmin(me);

  const [filters, setFilters] = useState({
    entity_type: "all",
    actor: "",
    search: "",
    date_from: "",
    date_to: "",
  });
  const [page, setPage] = useState(1);

  const logs = useAuditLogs({
    entity_type:
      filters.entity_type === "all" ? undefined : filters.entity_type,
    actor: filters.actor || undefined,
    search: filters.search || undefined,
    date_from: filters.date_from || undefined,
    date_to: filters.date_to || undefined,
    page,
    page_size: PAGE_SIZE,
  });

  const columns: Column<AuditLogRow>[] = [
    {
      key: "created_at",
      header: "When",
      render: (l) => (
        <div className="whitespace-nowrap">
          <p className="text-sm font-semibold text-forest-950">
            {formatDateLabel(l.created_at)}
          </p>
          <p className="text-xs text-ink-500">
            {new Date(l.created_at).toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      ),
    },
    {
      key: "actor",
      header: "By",
      render: (l) => (
        <div>
          <p className="text-sm font-semibold text-forest-950">
            {l.actor_name || "System"}
          </p>
          <p className="text-xs text-ink-500 capitalize">{l.actor_role || "—"}</p>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      render: (l) => (
        <span className="rounded-full bg-forest-50 px-2.5 py-1 font-mono text-[0.68rem] font-semibold text-forest-800">
          {lang === "bn" ? t(l.action) : prettyAction(l.action)}
        </span>
      ),
    },
    {
      key: "entity_type",
      header: "Area",
      render: (l) => (
        <span className="text-xs font-semibold text-ink-700 capitalize">
          {t(l.entity_type)}
        </span>
      ),
    },
    {
      key: "summary",
      header: "Details",
      render: (l) => (
        <div className="max-w-72">
          <p className="text-xs text-forest-950">{lang === "bn" ? translateAuditSummary(l.summary) : l.summary}</p>
          {l.entity_id && (
            <p className="truncate font-mono text-[0.62rem] text-ink-500">
              {l.entity_id}
            </p>
          )}
        </div>
      ),
    },
  ];

  if (meLoading) {
    return (
      <div className="admin-page">
        <AdminPageHeader eyebrow="Management" title="Audit log" />
        <p className="py-8 text-center text-sm text-ink-500">Loading…</p>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="admin-page">
        <AdminPageHeader eyebrow="Management" title="Audit log" />
        <div className="admin-surface mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-sand-100 text-ink-500">
            <ScrollText className="size-5" />
          </span>
          <p className="font-semibold text-forest-950">Admins only</p>
          <p className="text-sm text-ink-500">
            The audit log is available to administrators only.
          </p>
        </div>
      </div>
    );
  }

  const filterValue = {
    entity_type: filters.entity_type === "all" ? "" : filters.entity_type,
    actor: filters.actor,
    search: filters.search,
    date_from: filters.date_from,
    date_to: filters.date_to,
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Management"
        title="Audit log"
        description="Every admin and staff change is recorded here with the actor and time."
      />

      <FilterBar
        storageKey="audit-log"
        value={filterValue}
        onChange={(next) => {
          setFilters({
            entity_type: next.entity_type || "all",
            actor: next.actor ?? "",
            search: next.search ?? "",
            date_from: next.date_from ?? "",
            date_to: next.date_to ?? "",
          });
          setPage(1);
        }}
        onReset={() => {
          setFilters({
            entity_type: "all",
            actor: "",
            search: "",
            date_from: "",
            date_to: "",
          });
          setPage(1);
        }}
      >
        <div className="relative min-w-44 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500/60" />
          <Input
            className="h-9 pl-9"
            placeholder="Search details"
            value={filters.search}
            onChange={(e) => {
              setFilters((f) => ({ ...f, search: e.target.value }));
              setPage(1);
            }}
            aria-label="Search audit log"
          />
        </div>
        <Select
          value={filters.entity_type}
          onValueChange={(v) => {
            setFilters((f) => ({ ...f, entity_type: v ?? "all" }));
            setPage(1);
          }}
        >
          <SelectTrigger className="h-9 w-40" aria-label="Filter by area">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ENTITY_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {lang === "bn" ? translateBangla(t.label) : t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          className="h-9 w-40"
          placeholder="Actor name"
          value={filters.actor}
          onChange={(e) => {
            setFilters((f) => ({ ...f, actor: e.target.value }));
            setPage(1);
          }}
          aria-label="Filter by actor"
        />
        <DateRangePicker
          idPrefix="audit"
          label="Audit"
          from={filters.date_from}
          to={filters.date_to}
          onChange={({ from, to }) => {
            setFilters((f) => ({ ...f, date_from: from, date_to: to }));
            setPage(1);
          }}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        rows={logs.data?.logs ?? []}
        rowKey={(l) => l.id}
        loading={logs.isLoading}
        error={logs.error}
        emptyTitle="No log entries"
        emptyMessage="Changes will appear here as staff and admins work."
        page={page}
        pageSize={PAGE_SIZE}
        total={logs.data?.total ?? 0}
        onPageChange={setPage}
        exportPath="/admin/audit-logs/export"
        exportParams={{
          entity_type:
            filters.entity_type === "all" ? undefined : filters.entity_type,
          actor: filters.actor || undefined,
          search: filters.search || undefined,
          date_from: filters.date_from || undefined,
          date_to: filters.date_to || undefined,
        }}
        csvName="audit-log.csv"
      />
    </div>
  );
}
