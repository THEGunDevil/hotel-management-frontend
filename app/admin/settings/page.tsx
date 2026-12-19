"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { PageState } from "@/components/Shell";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { getSettings } from "@/lib/api";

export default function SettingsPage() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });

  useEffect(() => {
    if (settings.error) {
      toast.error(
        settings.error.message || "Could not load the hotel settings.",
      );
    }
  }, [settings.error]);
  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Management"
        title="Settings"
        description="Hotel contact details, booking payments and your staff profile."
      />
      <PageState loading={settings.isLoading} error={settings.error}>
        {settings.data && <SettingsForm initial={settings.data} />}
      </PageState>
    </div>
  );
}
