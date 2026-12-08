"use client";
import { useQuery } from "@tanstack/react-query";
import { PageState } from "@/components/Shell";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { getSettings } from "@/lib/api";

export default function SettingsPage() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <PageState loading={settings.isLoading} error={settings.error}>
        {settings.data && <SettingsForm initial={settings.data} />}
      </PageState>
    </div>
  );
}