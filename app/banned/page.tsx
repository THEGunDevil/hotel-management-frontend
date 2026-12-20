"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/queries";
import { logoutRequest } from "@/lib/authApi";

export default function BannedPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const site = useSiteSettings();

  const signOut = useMutation({
    mutationFn: logoutRequest,
    onSettled: () => {
      queryClient.clear();
      router.push("/admin/login");
    },
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-sand-50 px-4">
      <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-red-700">Account suspended</h1>
        <p className="mt-3 text-sm text-ink-600">
          Your account has been suspended. Please contact the hotel if you
          believe this is a mistake.
        </p>
        <div className="mt-6 space-y-1 text-sm text-ink-500">
          <p>{site.hotel_name}</p>
          {site.phone && <p>Phone: {site.phone}</p>}
          {site.email && <p>Email: {site.email}</p>}
          {site.address && <p>{site.address}</p>}
        </div>
        <Button
          className="mt-6 w-full"
          onClick={() => signOut.mutate()}
          disabled={signOut.isPending}
        >
          {signOut.isPending ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </div>
  );
}
