
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";

import { Button } from "./ui/button";
import ConfirmDialog from "./ConfirmDialog";
import { fetchCurrentUser, logoutRequest } from "@/lib/authApi";

function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [logoutOpen, setLogoutOpen] = useState(false);

  const { data: user, isLoading: isUserLoading } = useQuery({
    queryKey: ["user"],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const logout = useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["user"] });
      queryClient.removeQueries({ queryKey: ["bookings"] });

      setLogoutOpen(false);

      router.replace("/auth/login");
      router.refresh();
    },
  });

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const navLinks = [
    { href: "/", label: "Rooms" },
    { href: "/amenities", label: "Amenities & Guide" },
    { href: "/my-bookings", label: "My Bookings" },
  ];

  const isStaff = user?.role === "staff" || user?.role === "admin";

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-emerald-900 bg-emerald-950 px-4 py-4 text-white md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Link href="/" className="flex flex-col">
            <b className="text-lg tracking-tight">
              Padma Riverside Hotel
            </b>
            <span className="text-[11px] uppercase tracking-widest text-emerald-300">
              Brahmanbaria · Riverside Stay
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm md:flex">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`font-medium transition-colors ${
                  isActive(href)
                    ? "text-amber-300"
                    : "text-emerald-100 hover:text-white"
                }`}
              >
                {label}
              </Link>
            ))}

            {isStaff && (
              <Link
                href="/admin"
                className={`font-medium transition-colors ${
                  isActive("/admin")
                    ? "text-amber-300"
                    : "text-amber-200 hover:text-white"
                }`}
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {isUserLoading ? (
              <div className="h-8 w-24 animate-pulse rounded-md bg-emerald-900/70" />
            ) : user ? (
              <button
                type="button"
                onClick={() => {
                  logout.reset();
                  setLogoutOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-sm text-emerald-200 transition-colors hover:text-white"
              >
                <LogOut className="size-4" />
                Log out
              </button>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm text-emerald-200 transition-colors hover:text-white"
                >
                  Sign in
                </Link>

                <Link href="/auth/register">
                  <Button
                    size="sm"
                    className="bg-amber-500 font-medium text-emerald-950 hover:bg-amber-400"
                  >
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out of your account?"
        message={
          logout.isError
            ? `Logout failed: ${logout.error.message}`
            : "Are you sure you want to sign out? You will need to sign in again to access your account and bookings."
        }
        variant="default"
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        loadingLabel="Signing out..."
        isLoading={logout.isPending}
        onConfirm={() => logout.mutate()}
        onCancel={() => {
          setLogoutOpen(false);
          logout.reset();
        }}
      />
    </>
  );
}

export default Header;
