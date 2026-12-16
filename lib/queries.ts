"use client";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import * as api from "./api";
import type { AvailabilityQuery, BookingStatus } from "./api";

// ---------- Query keys: one list, so nothing is typed twice ----------
export const keys = {
  rooms: ["rooms"] as const,
  availableRooms: (q: AvailabilityQuery) =>
    ["rooms", "available", q.check_in, q.check_out, q.guests] as const,
  bookings: ["bookings"] as const,
  guests: ["guests"] as const,
  payments: ["payments"] as const,
  settings: ["settings"] as const,
  activities: ["activities"] as const,
};

// ---------- Reading data ----------
export const useRooms = () =>
  useQuery({ queryKey: keys.rooms, queryFn: api.getRooms });
export const useBookings = () =>
  useQuery({ queryKey: keys.bookings, queryFn: api.getBookings });
export const useGuests = () =>
  useQuery({ queryKey: keys.guests, queryFn: api.getGuests });
export const usePayments = () =>
  useQuery({ queryKey: keys.payments, queryFn: api.getPayments });
export const useActivities = () =>
  useQuery({ queryKey: keys.activities, queryFn: api.getActivities });
export const useSettings = () =>
  useQuery({
    queryKey: keys.settings,
    queryFn: api.getSettings,
    staleTime: 5 * 60_000,
  });

// Rooms that are free for the dates. Keeps the old list on screen while a new search loads.
export const useAvailableRooms = (q: AvailabilityQuery, enabled = true) =>
  useQuery({
    queryKey: keys.availableRooms(q),
    queryFn: () => api.getAvailableRooms(q),
    enabled,
    placeholderData: keepPreviousData,
  });

// ---------- Changing data ----------
// After a change succeeds, refresh every list that the change could have affected.
function useAction<V, R>(
  fn: (v: V) => Promise<R>,
  refresh: readonly (readonly unknown[])[],
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      Promise.all(
        refresh.map((queryKey) => qc.invalidateQueries({ queryKey })),
      ),
  });
}

export const useSaveRoom = () =>
  useAction(api.saveRoom, [keys.rooms, keys.activities]);
export const useDeleteRoom = () =>
  useAction(api.deleteRoom, [keys.rooms, keys.activities]);
export const useCreateBooking = () =>
  useAction(api.createBooking, [
    keys.bookings,
    keys.rooms,
    keys.payments,
    keys.activities,
  ]);
export const useSetBookingStatus = () =>
  useAction(
    ({ id, status }: { id: string; status: BookingStatus }) =>
      api.setBookingStatus(id, status),
    [keys.bookings, keys.rooms, keys.activities],
  );
export const usecheck_out = () =>
  useAction(
    ({ id, extra, note }: { id: string; extra: number; note: string }) =>
      api.check_out(id, extra, note),
    [keys.bookings, keys.rooms, keys.activities],
  );
export const useAddPayment = () =>
  useAction(api.addPayment, [keys.payments, keys.bookings, keys.activities]);
export const useSaveGuest = () =>
  useAction(api.saveGuest, [keys.guests, keys.activities]);
export const useSaveSettings = () =>
  useAction(api.saveSettings, [keys.settings]);
