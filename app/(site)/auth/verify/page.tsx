"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  OtpChannel,
  fetchCurrentUser,
  isVerified,
  sendOtp,
  verifyOtp,
} from "@/lib/authApi";

export default function VerifyPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [channel, setChannel] = useState<OtpChannel>("email");
  const [code, setCode] = useState("");

  const user = useQuery({ queryKey: ["user"], queryFn: fetchCurrentUser, retry: false });
  const send = useMutation({ mutationFn: sendOtp });
  const verify = useMutation({
    mutationFn: verifyOtp,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["user"] });
      router.replace("/");
    },
  });

  if (user.isLoading) return <p className="p-10 text-center">Loading…</p>;

  if (!user.data) {
    return (
      <p className="p-10 text-center">
        Please <Link href="/auth/login" className="underline">sign in</Link> first.
      </p>
    );
  }

  if (isVerified(user.data)) {
    return (
      <p className="p-10 text-center">
        Your account is verified. <Link href="/" className="underline">Book a room</Link>
      </p>
    );
  }

  const choose = (c: OtpChannel) => {
    setChannel(c);
    setCode("");
    send.reset();
    verify.reset();
  };
  const target = channel === "email" ? user.data.email : user.data.phone;
  const error = verify.error ?? send.error;

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h1 className="text-xl font-bold">Verify your account</h1>
          <div className="grid grid-cols-2 gap-2">
            {(["email", "phone"] as const).map((c) => (
              <Button key={c} variant={channel === c ? "default" : "outline"} onClick={() => choose(c)}>
                {c === "email" ? "Email" : "Phone"}
              </Button>
            ))}
          </div>
          <p className="text-sm text-stone-600">We will send a 6-digit code to {target || "-"}.</p>
          <Button className="w-full" disabled={send.isPending || !target} onClick={() => send.mutate(channel)}>
            {send.isPending ? "Sending…" : send.isSuccess ? "Send again" : "Send code"}
          </Button>
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <Button
            className="w-full"
            disabled={code.length !== 6 || verify.isPending}
            onClick={() => verify.mutate({ channel, code })}
          >
            {verify.isPending ? "Checking…" : "Verify"}
          </Button>
          {error && <p className="text-sm text-red-600">{error.message}</p>}
        </CardContent>
      </Card>
    </main>
  );
}
