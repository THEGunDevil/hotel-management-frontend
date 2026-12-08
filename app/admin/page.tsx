"use client";
import { useQuery } from "@tanstack/react-query";
import { PageState } from "@/components/Shell";
import { RecentBookings } from "@/components/dashboard/RecentBookings";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { getActivities, getBookings, getRooms } from "@/lib/api";
import { StatsGrid } from "@/components/dashboard/StatGrid";
// This page only loads the data and puts the pieces in order.
export default function Dashboard() {
  const rooms = useQuery({ queryKey: ["rooms"], queryFn: getRooms });
  const bookings = useQuery({ queryKey: ["bookings"], queryFn: getBookings });
  const activities = useQuery({ queryKey: ["activities"], queryFn: getActivities });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Today at the hotel</h1>
      <PageState loading={rooms.isLoading || bookings.isLoading} error={rooms.error || bookings.error}>
        <StatsGrid rooms={rooms.data ?? []} bookings={bookings.data ?? []} />
        <div className="grid gap-4 lg:grid-cols-3">
          <RecentBookings bookings={bookings.data ?? []} rooms={rooms.data ?? []} />
          <RecentActivity activities={activities.data ?? []} loading={activities.isLoading} />
        </div>
      </PageState>
    </div>
  );
}