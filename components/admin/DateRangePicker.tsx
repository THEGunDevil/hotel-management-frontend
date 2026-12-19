"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DateRangePicker({
  from,
  to,
  onChange,
  label = "Date range",
  idPrefix = "range",
}: {
  from: string;
  to: string;
  onChange: (v: { from: string; to: string }) => void;
  label?: string;
  idPrefix?: string;
}) {
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="space-y-1">
        <Label htmlFor={`${idPrefix}-from`} className="text-[0.68rem] font-semibold text-ink-500">
          {label} from
        </Label>
        <Input
          id={`${idPrefix}-from`}
          type="date"
          value={from}
          className="h-9 w-40"
          onChange={(e) => onChange({ from: e.target.value, to })}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`${idPrefix}-to`} className="text-[0.68rem] font-semibold text-ink-500">
          to
        </Label>
        <Input
          id={`${idPrefix}-to`}
          type="date"
          value={to}
          className="h-9 w-40"
          onChange={(e) => onChange({ from, to: e.target.value })}
        />
      </div>
    </div>
  );
}
