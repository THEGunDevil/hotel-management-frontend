"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Building2,
  Clock,
  CreditCard,
  Globe,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Smartphone,
  Text,
  UserRound,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { validEmail } from "@/lib/validation";
import { Settings, saveSettings } from "@/lib/api";
import { useMutation } from "@tanstack/react-query";

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="admin-surface overflow-hidden">
      <div className="flex items-start gap-3 border-b border-forest-950/8 px-5 py-4 sm:px-6">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-forest-950">{title}</h2>
          <p className="mt-0.5 text-xs text-ink-500">{description}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE_PATTERN = /^01\d{3}-?\d{6}$/;
const WHATSAPP_PATTERN = /^\+?[1-9]\d{7,14}$/;
const validHttpUrl = (value: string) => {
  try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) && !!url.hostname && !url.username && !url.password; }
  catch { return false; }
};
const SENDER_ID_PATTERN = /^[A-Za-z0-9 ._-]*$/;

function ToggleRow({
  id,
  checked,
  onChange,
  title,
  description,
  disabled = false,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description: string;
  disabled?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className={`flex items-start justify-between gap-4 rounded-xl border border-forest-950/8 bg-sand-50/70 p-4 ${
        disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer"
      }`}
    >
      <span className="min-w-0">
        <span className="block text-sm font-bold text-forest-950">{title}</span>
        <span className="mt-0.5 block text-xs leading-5 text-ink-500">
          {description}
        </span>
      </span>
      <span className="relative inline-flex shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="block h-6 w-11 rounded-full bg-forest-400/40 transition-colors peer-checked:bg-forest-500 peer-focus-visible:ring-3 peer-focus-visible:ring-forest-500/25" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 left-0.5 size-5 rounded-full bg-[#fff] shadow-sm transition-transform peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}

export function SettingsForm({ initial }: { initial: Settings }) {
  const qc = useQueryClient();
  const [f, setF] = useState<Settings>(initial);
  const [baseline, setBaseline] = useState<Settings>(initial);
  const [err, setErr] = useState<Record<string, string>>({});

  const dirty = JSON.stringify(f) !== JSON.stringify(baseline);
  const hasSmsSender =
    f.sms_sender_id.trim().length > 0 || Boolean(f.sms_sender_fallback);
  const phoneToggleLocked = !hasSmsSender && !f.phone_verification_enabled;

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const save = useMutation({
    mutationFn: () => saveSettings(f),
    onSuccess: (saved) => {
      const next: Settings = {
        ...f,
        ...saved,
        policies:
          typeof saved.policies === "string" ? saved.policies : f.policies,
      };
      setF(next);
      setBaseline(next);
      // "settings" is the parent key of "settings/public", so this
      // refreshes the public website without a page reload.
      qc.invalidateQueries({ queryKey: ["settings"] });
      qc.invalidateQueries({ queryKey: ["settings", "public"] });
      toast.success("Settings saved. The public website is updated.");
    },
    onError: (e: Error) => toast.error(e.message || "Could not save settings."),
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.hotel_name.trim().length < 2) e.hotel_name = "Enter the hotel name.";
    if (!PHONE_PATTERN.test(f.phone.trim()))
      e.phone = "Enter a valid phone number, like 01711-000111.";
    if (!WHATSAPP_PATTERN.test(f.whatsapp.trim().replace(/ /g, "")))
      e.whatsapp = "Use digits with country code, like 8801711000111.";
    if (!validEmail(f.email)) e.email = "Enter a valid email.";
    if (f.address.trim().length < 4) e.address = "Enter the hotel address.";
    if (f.map_url.trim() && !validHttpUrl(f.map_url.trim()))
      e.map_url = "Enter a full http(s) link.";
    if (!TIME_PATTERN.test(f.check_in_time))
      e.check_in_time = "Use 24-hour time, like 12:00.";
    if (!TIME_PATTERN.test(f.check_out_time))
      e.check_out_time = "Use 24-hour time, like 11:00.";
    if (f.policies.length > 1000)
      e.policies = "Keep policies under 1000 characters.";
    if (f.footer_text.length > 500)
      e.footer_text = "Keep the footer text under 500 characters.";
    if (f.hero_title.trim().length < 2)
      e.hero_title = "Enter a hero title.";
    if (f.hero_subtitle.length > 300)
      e.hero_subtitle = "Keep the hero text under 300 characters.";
    if (f.tagline.length > 80) e.tagline = "Keep the tagline under 80 characters.";
    if (f.location_label.trim().length < 2)
      e.location_label = "Enter a short location.";
    if (f.facebook_url.trim() && !validHttpUrl(f.facebook_url.trim()))
      e.facebook_url = "Enter a full http(s) link.";
    if (f.instagram_url.trim() && !validHttpUrl(f.instagram_url.trim()))
      e.instagram_url = "Enter a full http(s) link.";
    if (f.admin_name.trim().length < 2) e.admin_name = "Enter your name.";
    if (!validEmail(f.admin_email))
      e.admin_email = "Enter a valid email.";
    if (
      !Number.isInteger(f.deposit_percent) ||
      f.deposit_percent < 1 ||
      f.deposit_percent > 99
    )
      e.deposit_percent = "Enter a percentage between 1 and 99.";
    if (f.sms_sender_id.trim().length > 32)
      e.sms_sender_id = "Keep the sender ID under 32 characters.";
    else if (!SENDER_ID_PATTERN.test(f.sms_sender_id.trim()))
      e.sms_sender_id = "Use letters, numbers, spaces, dots, dashes or underscores.";
    else if (f.phone_verification_enabled && !hasSmsSender)
      e.sms_sender_id =
        "Add an SMS sender ID before turning on phone verification.";
    setErr(e);
    const messages = Object.values(e);
    if (messages.length) {
      toast.error(
        messages.length === 1
          ? messages[0]
          : `Fix ${messages.length} fields before saving. ${messages[0]}`,
      );
      return;
    }
    save.mutate();
  };

  type TextKey = Exclude<
    keyof Settings,
    "deposit_percent" | "deposit_enabled" | "phone_verification_enabled" | "show_language_toggle"
  >;

  const field = (
    k: TextKey,
    label: string,
    icon?: React.ReactNode,
    placeholder?: string,
    type = "text",
    hint?: string,
  ) => (
    <div className="space-y-1.5">
      <Label
        htmlFor={`settings-${k}`}
        className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
      >
        {label}
      </Label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-500/60">
            {icon}
          </span>
        )}
        <Input
          id={`settings-${k}`}
          type={type}
          value={String(f[k] ?? "")}
          placeholder={placeholder}
          onChange={(e) => setF({ ...f, [k]: e.target.value })}
          aria-invalid={!!err[k]}
          className={icon ? "pl-10" : ""}
        />
      </div>
      {err[k] ? (
        <p className="text-xs font-medium text-red-600">{err[k]}</p>
      ) : hint ? (
        <p className="text-xs text-ink-500">{hint}</p>
      ) : null}
    </div>
  );

  return (
    <div className="max-w-4xl space-y-5">
      <Section
        icon={Building2}
        title="Hotel details"
          description="Used on the site, invoices, vouchers and guest messages."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {field(
            "hotel_name",
            "Hotel name",
            <Building2 className="size-4" />,
            "Hotel name",
          )}
          {field(
            "tagline",
            "Tagline",
            undefined,
            "Brahmanbaria · Riverside",
            "text",
            "Small line under the hotel name.",
          )}
          {field(
            "phone",
            "Phone",
            <Phone className="size-4" />,
            "01711-000111",
            "tel",
          )}
          {field(
            "whatsapp",
            "WhatsApp number",
            <MessageCircle className="size-4" />,
            "8801711000111",
            "tel",
            "Digits with country code, no plus or spaces.",
          )}
          {field(
            "email",
            "Email",
            <Mail className="size-4" />,
            "stay@example.com",
            "email",
          )}
          {field(
            "address",
            "Address",
            <MapPin className="size-4" />,
            "Station Road, Brahmanbaria",
          )}
          {field(
            "location_label",
            "Short location",
            <MapPin className="size-4" />,
            "Station Road, Brahmanbaria",
            "text",
            "Used in headings and badges.",
          )}
          {field(
            "map_url",
            "Map link",
            <Globe className="size-4" />,
            "https://maps.google.com/...",
            "url",
          )}
          {field(
            "facebook_url",
            "Facebook link (optional)",
            <Globe className="size-4" />,
            "https://facebook.com/...",
            "url",
          )}
          {field(
            "instagram_url",
            "Instagram link (optional)",
            <Globe className="size-4" />,
            "https://instagram.com/...",
            "url",
          )}
          <div className="space-y-1.5">
            <Label
              htmlFor="settings-currency"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Currency
            </Label>
            <div className="relative">
              <Wallet className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500/60" />
              <Input
                id="settings-currency"
                disabled
                value="BDT (৳ Bangladeshi Taka)"
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </Section>

      <Section
        icon={Clock}
        title="Arrival times & policies"
          description="Times and rules shown on the website."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {field(
            "check_in_time",
            "Check-in time",
            <Clock className="size-4" />,
            "12:00",
            "time",
            "24-hour time (HH:MM).",
          )}
          {field(
            "check_out_time",
            "Check-out time",
            <Clock className="size-4" />,
            "11:00",
            "time",
            "24-hour time (HH:MM).",
          )}
          <div className="space-y-1.5 sm:col-span-2">
            <Label
              htmlFor="settings-policies"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Policies (one per line)
            </Label>
            <Textarea
              id="settings-policies"
              rows={3}
              value={f.policies}
              onChange={(e) => setF({ ...f, policies: e.target.value })}
              aria-invalid={!!err.policies}
            />
            {err.policies && (
              <p className="text-xs font-medium text-red-600">{err.policies}</p>
            )}
          </div>
        </div>
      </Section>

      <Section
        icon={Text}
        title="Home page & footer text"
          description="Text for the home page and footer."
      >
        <div className="grid gap-4">
          {field(
            "hero_title",
            "Hero title",
            undefined,
            "A quiet stay by the river.",
          )}
          <div className="space-y-1.5">
            <Label
              htmlFor="settings-hero_subtitle"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Hero text
            </Label>
            <Textarea
              id="settings-hero_subtitle"
              rows={3}
              value={f.hero_subtitle}
              onChange={(e) => setF({ ...f, hero_subtitle: e.target.value })}
              aria-invalid={!!err.hero_subtitle}
            />
            {err.hero_subtitle && (
              <p className="text-xs font-medium text-red-600">
                {err.hero_subtitle}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="settings-footer_text"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Footer description
            </Label>
            <Textarea
              id="settings-footer_text"
              rows={3}
              value={f.footer_text}
              onChange={(e) => setF({ ...f, footer_text: e.target.value })}
              aria-invalid={!!err.footer_text}
            />
            {err.footer_text && (
              <p className="text-xs font-medium text-red-600">
                {err.footer_text}
              </p>
            )}
          </div>
        </div>
      </Section>

        <Section
          icon={Globe}
          title="Language"
          description="Set language options for the app."
        >
          <ToggleRow
            id="settings-language-toggle"
            checked={f.show_language_toggle}
            onChange={(checked) => setF({ ...f, show_language_toggle: checked })}
            title="Show language switch"
            description="When off, the app uses English."
          />
        </Section>

        <Section
        icon={CreditCard}
        title="Booking payments"
          description="Set the advance payment for bookings."
      >
        <div className="space-y-4">
          <ToggleRow
            id="settings-deposit-enabled"
            checked={f.deposit_enabled}
            onChange={(checked) => setF({ ...f, deposit_enabled: checked })}
            title="Advance deposit"
            description="Let guests pay a share of the total when they book. Turn off to offer pay at hotel only."
          />
          <div className="space-y-1.5">
            <Label
              htmlFor="settings-deposit"
              className="text-xs font-semibold tracking-wider text-ink-700 uppercase"
            >
              Advance deposit (%)
            </Label>
            <Input
              id="settings-deposit"
              type="number"
              min={1}
              max={99}
              value={f.deposit_percent}
              disabled={!f.deposit_enabled}
              onChange={(e) =>
                setF({
                  ...f,
                  deposit_percent:
                    e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
              aria-invalid={!!err.deposit_percent}
              className="max-w-40"
            />
            {err.deposit_percent ? (
              <p className="text-xs font-medium text-red-600">
                {err.deposit_percent}
              </p>
            ) : (
              <p className="text-xs leading-5 text-ink-500">
                {f.deposit_enabled
                  ? "Guests can pay this share when booking. Use a value between 1 and 99."
                  : "Advance deposit is off. Guests will only see pay at hotel."}
              </p>
            )}
          </div>
        </div>
      </Section>

      <Section
        icon={Smartphone}
        title="Phone verification"
        description="Ask guests to confirm their mobile number with an SMS code."
      >
        <div className="space-y-4">
          {f.sms_last_error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-5 text-red-800"
            >
              <p className="font-bold">SMS sending failed</p>
              <p className="mt-1 break-words">{f.sms_last_error}</p>
              <p className="mt-1">
                Check your BulkSMSBD sender ID and account. New guest bookings
                requiring SMS verification will be cancelled if delivery fails.
              </p>
              {f.sms_last_error_at && (
                <p className="mt-1 opacity-80">
                  Last failed attempt:{" "}
                  {new Date(f.sms_last_error_at).toLocaleString()}
                </p>
              )}
            </div>
          )}
          <ToggleRow
            id="settings-phone-verification"
            checked={f.phone_verification_enabled}
            disabled={phoneToggleLocked}
            onChange={(checked) =>
              setF({ ...f, phone_verification_enabled: checked })
            }
            title="Phone verification (SMS OTP)"
            description="When on, new online booking requests need a 6-digit SMS code, and guests can verify their phone from the account page."
          />
          {!hasSmsSender && (
            <p
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 font-medium text-amber-800"
            >
              {f.phone_verification_enabled
                ? "Phone verification is on, but no SMS sender ID is set. Add a sender ID below or turn it off before saving. Guests cannot verify by SMS without one."
                : "Add an SMS sender ID below before turning on phone verification. Guest bookings need it to send SMS codes."}
            </p>
          )}
          {field(
            "sms_sender_id",
            "SMS sender ID",
            <Smartphone className="size-4" />,
            "Approved BulkSMSBD sender ID",
            "text",
            f.sms_sender_fallback
              ? "Approved sender ID from BulkSMSBD. Leave empty to use the server setting."
              : "Approved sender ID from BulkSMSBD. Required before turning on phone verification.",
          )}
        </div>
      </Section>

      <Section
        icon={UserRound}
        title="Your profile"
        description="Contact details for the hotel administrator. Not shown publicly."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {field(
            "admin_name",
            "Your name",
            <UserRound className="size-4" />,
            "Your full name",
          )}
          {field(
            "admin_email",
            "Your email",
            <Mail className="size-4" />,
            "you@example.com",
            "email",
          )}
        </div>
      </Section>

      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-forest-950/8 bg-white p-4 sm:flex-row sm:items-center sm:px-6">
        <p className="text-xs text-ink-500">
          {dirty
            ? "You have unsaved changes."
            : "Changes apply to the public website, new invoices and guest messages right away."}
        </p>
        <Button
          onClick={submit}
          disabled={save.isPending || !dirty}
          className="h-10 w-full sm:w-auto"
        >
          {save.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
