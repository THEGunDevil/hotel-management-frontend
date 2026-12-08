import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

// One number with an icon and a label. Used once for each stat.
export function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 pt-6">
        <Icon className="size-8 text-emerald-700" />
        <div>
          <div className="text-2xl font-semibold">{value}</div>
          <div className="text-sm text-stone-500">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}