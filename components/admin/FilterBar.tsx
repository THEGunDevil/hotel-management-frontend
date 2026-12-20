/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { Bookmark, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type SavedFilter = { name: string; value: Record<string, string> };

export function FilterBar({
  storageKey,
  value,
  onChange,
  onReset,
  children,
}: {
  storageKey: string;
  value: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
  onReset: () => void;
  children: React.ReactNode;
}) {
  const storageName = `hotel-filters:${storageKey}`;
  const [saved, setSaved] = useState<SavedFilter[]>([]);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageName);
      if (raw) setSaved(JSON.parse(raw) as SavedFilter[]);
    } catch {
      setSaved([]);
    }
  }, [storageName]);

  const persist = (list: SavedFilter[]) => {
    setSaved(list);
    try {
      localStorage.setItem(storageName, JSON.stringify(list));
    } catch {
      // Storage can be full or blocked; saved filters are optional.
    }
  };

  const saveCurrent = () => {
    const name = window.prompt("Name this filter");
    if (!name?.trim()) return;
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(value)) if (v) clean[k] = v;
    const list = [...saved.filter((s) => s.name !== name.trim()), { name: name.trim(), value: clean }];
    persist(list);
    setSelected(name.trim());
  };

  return (
    <div className="space-y-3">
      <div className="admin-surface flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center">
        {children}
        <div className="flex items-center gap-2 sm:ml-auto">
          <Select
            value={selected}
            onValueChange={(v) => {
              const name = v ?? "";
              setSelected(name);
              const found = saved.find((s) => s.name === name);
              if (found) onChange(found.value);
            }}
          >
            <SelectTrigger className="h-9 w-40" aria-label="Saved filters">
              <SelectValue placeholder="Saved filters" />
            </SelectTrigger>
            <SelectContent>
              {saved.length === 0 ? (
                <SelectItem value="" disabled>
                  No saved filters
                </SelectItem>
              ) : (
                saved.map((s) => (
                  <SelectItem key={s.name} value={s.name}>
                    {s.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <Button type="button" variant="outline" size="sm" className="h-9" onClick={saveCurrent}>
            <Bookmark className="size-3.5" />
            Save
          </Button>
          {selected && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Delete saved filter"
              onClick={() => {
                persist(saved.filter((s) => s.name !== selected));
                setSelected("");
              }}
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
          <Button type="button" variant="ghost" size="sm" className="h-9" onClick={onReset}>
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
