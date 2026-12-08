import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// A short list of what just happened in the hotel.
export function RecentActivity({ activities, loading }: { activities: string[]; loading?: boolean }) {
  return (
    <Card>
      <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
      <CardContent>
        {loading ? <p className="text-sm text-stone-500">Loading…</p>
          : activities.length === 0 ? <p className="text-sm text-stone-500">Nothing has happened yet today.</p>
          : <ul className="space-y-2 text-sm">{activities.map((a, i) => <li key={i}>{a}</li>)}</ul>}
      </CardContent>
    </Card>
  );
}