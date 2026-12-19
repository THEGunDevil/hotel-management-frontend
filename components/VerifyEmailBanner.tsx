"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MailWarning, X } from "lucide-react";
import { AuthApiError, fetchCurrentUser } from "@/lib/authApi";

// Reminder for signed-in guests who have not verified their email yet.
// It stays out of the way so they can verify later.
export function VerifyEmailBanner() {
  const [hidden, setHidden] = useState(false);

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      try {
        return await fetchCurrentUser();
      } catch (error) {
        if (error instanceof AuthApiError && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  if (
    hidden ||
    !user ||
    user.role !== "guest" ||
    user.email_verified ||
    user.phone_verified
  ) {
    return null;
  }

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-amber-50 text-amber-900"
    >
      <div className="site-container flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 text-sm">
        <p className="flex items-center gap-2">
          <MailWarning className="size-4 shrink-0 text-amber-700" />
          <span>
            Your email is not verified yet. You can verify it now or later.
          </span>
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/auth/verify"
            className="inline-flex h-8 items-center rounded-lg bg-amber-700 px-3 text-xs font-bold text-white transition-colors hover:bg-amber-800"
          >
            Verify email
          </Link>
          <button
            type="button"
            aria-label="Dismiss reminder"
            title="Verify later"
            onClick={() => setHidden(true)}
            className="grid size-8 cursor-pointer place-items-center rounded-lg text-amber-800 transition-colors hover:bg-amber-100"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
