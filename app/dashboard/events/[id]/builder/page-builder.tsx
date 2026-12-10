
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  ExternalLink,
  ImagePlus,
  Loader2,
  Monitor,
  Palette,
  Save,
  Type,
} from "lucide-react";

import type { EventPageInput } from "@/lib/validations/event-page";
import { MAX_BANNER_IMAGE_BYTES } from "@/lib/validations/event-page";
import Image from "next/image";

type EventData = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
  venue: string | null;
  location: string | null;
  isOnline: boolean;
  isPublished: boolean;
  page: {
    headline: string | null;
    subheadline: string | null;
    aboutText: string | null;
    bannerImage: string | null;
    primaryColor: string;
    templateName: string;
  } | null;
};

const defaultPage: EventPageInput = {
  headline: "",
  subheadline: "",
  aboutText: "",
  bannerImage: "",
  primaryColor: "#2563EB",
  templateName: "default",
};

const colors = [
  "#2563EB",
  "#FF5A36",
  "#16A36A",
  "#7C3AED",
  "#E11D48",
  "#171717",
];

const templates = [
  {
    value: "default",
    label: "Classic",
    description: "Balanced and professional",
  },
  {
    value: "modern",
    label: "Modern",
    description: "Bold and expressive",
  },
  {
    value: "minimal",
    label: "Minimal",
    description: "Clean and simple",
  },
] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default function PageBuilder({
  eventId,
}: {
  eventId: string;
}) {
  const [event, setEvent] = useState<EventData | null>(null);
  const [form, setForm] = useState<EventPageInput>(defaultPage);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [readingBanner, setReadingBanner] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/events/${eventId}/page`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load event.");
        }

        if (!active) return;

        const eventData = result.event as EventData;

        setEvent(eventData);

        if (eventData.page) {
          setForm({
            headline: eventData.page.headline || "",
            subheadline: eventData.page.subheadline || "",
            aboutText: eventData.page.aboutText || "",
            bannerImage: eventData.page.bannerImage || "",
            primaryColor:
              eventData.page.primaryColor || "#2563EB",
            templateName:
              (eventData.page.templateName as EventPageInput["templateName"]) ||
              "default",
          });
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load event."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadEvent();

    return () => {
      active = false;
    };
  }, [eventId]);

  const updateField = <K extends keyof EventPageInput>(
    key: K,
    value: EventPageInput[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSuccess("");
  };

  const readBanner = (file: File) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Choose a PNG, JPG, or WebP image.");
      return;
    }

    if (file.size > MAX_BANNER_IMAGE_BYTES) {
      setError("Image size must be 5MB or less.");
      return;
    }

    setReadingBanner(true);
    setError("");

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("Unable to read the selected image.");
      } else {
        updateField("bannerImage", reader.result);
      }
      setReadingBanner(false);
    };
    reader.onerror = () => {
      setError("Unable to read the selected image.");
      setReadingBanner(false);
    };
    reader.readAsDataURL(file);
  };

  const savePage = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/events/${eventId}/page`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        const firstFieldError = result.errors
          ? Object.values(result.errors).flat()[0]
          : null;

        throw new Error(
          firstFieldError || result.message || "Unable to save page."
        );
      }

      setSuccess("Your landing page has been saved successfully.");
      setEvent((previous) =>
        previous ? { ...previous, page: result.page } : previous
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save page."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F7F6F0]">
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <Loader2 size={20} className="animate-spin" />
          Loading landing page builder...
        </div>
      </main>
    );
  }

  if (error && !event) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-[#F7F6F0] px-4">
        <p className="text-sm font-semibold text-red-600">{error}</p>
        <Link
          href="/dashboard/events"
          className="rounded-full bg-[#171717] px-5 py-2.5 text-sm font-bold text-white"
        >
          Back to events
        </Link>
      </main>
    );
  }

  if (!event) return null;

  const headline = form.headline || event.title;
  const subheadline =
    form.subheadline || event.description || "An experience worth remembering.";

  const isModern = form.templateName === "modern";
  const isMinimal = form.templateName === "minimal";

  const previewBackground = isModern
    ? "#171717"
    : isMinimal
      ? "#FFFFFF"
      : "#F7F6F0";

  const previewText = isModern ? "#FFFFFF" : "#171717";

  return (
    <main className="min-h-dvh bg-[#F7F6F0] text-[#171717]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-black/10 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/dashboard/events/${eventId}`}
              className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              aria-label="Back to event"
            >
              <ArrowLeft size={18} />
            </Link>

            <div className="min-w-0">
              <Link
                href="/"
                className="hidden text-lg font-black tracking-tight sm:block"
              >
                eventflow<span className="text-[#FF5A36]">.</span>
              </Link>
              <p className="truncate text-xs font-semibold sm:text-sm">
                Landing Page Builder
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`hidden rounded-full px-3 py-1.5 text-[10px] font-bold sm:inline-flex ${event.isPublished
                ? "bg-[#DAF7EC] text-[#18734F]"
                : "bg-[#FFF2D5] text-[#946200]"
                }`}
            >
              {event.isPublished ? "Published" : "Draft"}
            </span>

            {event.isPublished && (
              <Link
                href={`/events/${event.slug}`}
                target="_blank"
                className="hidden items-center gap-1.5 rounded-full border border-black/10 px-3 py-2 text-xs font-semibold sm:inline-flex"
              >
                Preview public page
                <ExternalLink size={13} />
              </Link>
            )}

            <button
              type="button"
              onClick={() => void savePage()}
              disabled={saving || readingBanner}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF5A36] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#e94a28] disabled:opacity-60 sm:px-5 sm:text-sm"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving
                ? "Saving..."
                : readingBanner
                  ? "Reading image..."
                  : "Save changes"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-start gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(340px,430px)_minmax(0,1fr)] lg:gap-6 lg:px-8 lg:py-6">
        {/* Editor */}
        <section className="space-y-4">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">
              Customize your event
            </p>
            <h1 className="text-2xl font-black tracking-tight">
              Landing page<span className="text-[#FF5A36]">.</span>
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              Make your event stand out and attract attendees.
            </p>
          </div>

          {/* Content Settings */}
          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-[#DAF7EC] p-2.5">
                <Type size={18} />
              </div>
              <div>
                <h2 className="text-sm font-bold">Page content</h2>
                <p className="text-[11px] text-gray-500">
                  Write the message visitors will see.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold">
                  Headline
                </label>
                <input
                  value={form.headline}
                  onChange={(e) => updateField("headline", e.target.value)}
                  maxLength={150}
                  placeholder={event.title}
                  className="w-full rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
                />
                <p className="mt-1 text-right text-[10px] text-gray-400">
                  {form.headline?.length || 0}/150
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold">
                  Subheadline
                </label>
                <textarea
                  rows={2}
                  maxLength={250}
                  value={form.subheadline}
                  onChange={(e) =>
                    updateField("subheadline", e.target.value)
                  }
                  placeholder="A short and exciting introduction..."
                  className="w-full resize-y rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold">
                  About this event
                </label>
                <textarea
                  rows={5}
                  maxLength={3000}
                  value={form.aboutText}
                  onChange={(e) =>
                    updateField("aboutText", e.target.value)
                  }
                  placeholder="Tell visitors what makes this event special..."
                  className="w-full resize-y rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
                />
                <p className="mt-1 text-right text-[10px] text-gray-400">
                  {form.aboutText?.length || 0}/3000
                </p>
              </div>
            </div>
          </section>

          {/* Banner Settings */}

          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-[#FFE2D9] p-2.5">
                <ImagePlus size={18} />
              </div>
              <div>
                <h2 className="text-sm font-bold">Banner image</h2>
                <p className="text-[11px] text-gray-500">
                  Upload an image for your event banner.
                </p>
              </div>
            </div>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const input = e.currentTarget;
                const file = e.target.files?.[0];
                input.value = "";
                if (file) readBanner(file);
              }}
              className="w-full rounded-xl border border-black/10 px-3.5 py-3 text-sm"
            />

            <p className="mt-2 text-[10px] leading-relaxed text-gray-400">
              PNG, JPG or WebP. Maximum file size: 5MB. Save changes to publish the upload.
            </p>

            {form.bannerImage && (
              <div className="relative mt-3 h-36 w-full overflow-hidden rounded-xl border border-black/5">
                <Image
                  src={form.bannerImage}
                  alt="Event banner preview"
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            )}
          </section>


          {/* Design Settings */}
          <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-[#E8FF78] p-2.5">
                <Palette size={18} />
              </div>
              <div>
                <h2 className="text-sm font-bold">Design & appearance</h2>
                <p className="text-[11px] text-gray-500">
                  Choose your page style.
                </p>
              </div>
            </div>

            <label className="mb-2 block text-xs font-bold">
              Primary color
            </label>

            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => updateField("primaryColor", color)}
                  aria-label={`Select color ${color}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${form.primaryColor === color
                    ? "border-[#171717] scale-110"
                    : "border-transparent"
                    }`}
                  style={{ backgroundColor: color }}
                >
                  {form.primaryColor === color && (
                    <Check size={16} className="text-white" />
                  )}
                </button>
              ))}

              <label
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-black/10"
                title="Choose custom color"
              >
                <input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) =>
                    updateField("primaryColor", e.target.value)
                  }
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <Palette size={17} />
              </label>
            </div>

            <label className="mb-2 block text-xs font-bold">
              Choose a template
            </label>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {templates.map((template) => (
                <button
                  key={template.value}
                  type="button"
                  onClick={() =>
                    updateField("templateName", template.value)
                  }
                  className={`rounded-xl border p-3 text-left transition ${form.templateName === template.value
                    ? "border-[#FF5A36] bg-[#FFF1EC]"
                    : "border-black/10 hover:bg-gray-50"
                    }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold">
                      {template.label}
                    </span>
                    {form.templateName === template.value && (
                      <Check size={15} className="text-[#FF5A36]" />
                    )}
                  </div>
                  <p className="text-[10px] leading-relaxed text-gray-500">
                    {template.description}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-xs font-medium text-green-700"
            >
              <Check size={16} />
              {success}
            </div>
          )}

          <button
            type="button"
            onClick={() => void savePage()}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e94a28] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving changes..." : "Save landing page"}
          </button>
        </section>

        {/* Live Preview */}
        <section className="min-w-0 lg:sticky lg:top-21">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">Live preview</h2>
              <p className="mt-0.5 text-[11px] text-gray-500">
                Changes appear here as you edit.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DAF7EC] px-3 py-1.5 text-[10px] font-bold">
              <Monitor size={13} />
              Desktop preview
            </span>
          </div>

          <div
            className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm"
            style={{ backgroundColor: previewBackground }}
          >
            {/* Preview Navbar */}
            <div
              className="flex items-center justify-between border-b border-black/5 px-4 py-3 sm:px-6"
              style={{ color: previewText }}
            >
              <span className="text-lg font-black tracking-tight">
                event<span style={{ color: form.primaryColor }}>flow.</span>
              </span>

              <span className="rounded-full px-3 py-2 text-[10px] font-bold text-white" style={{ backgroundColor: form.primaryColor }}>
                Register now
              </span>
            </div>

            {/* Hero */}
            <div
              className="relative overflow-hidden px-5 py-10 sm:px-10 sm:py-14"
              style={{
                backgroundColor: isModern
                  ? "#252525"
                  : isMinimal
                    ? "#FFFFFF"
                    : "#DAF7EC",
                color: isModern ? "#FFFFFF" : "#171717",
              }}
            >
              {form.bannerImage ? (
                <div className="mb-6 overflow-hidden rounded-xl">
                  <Image
                    src={form.bannerImage}
                    alt="Event banner"
                    width={1200}
                    height={600}
                    className="h-40 w-full object-cover sm:h-56"
                    unoptimized
                  />
                </div>
              ) : (
                <div
                  className="mb-6 flex h-32 items-center justify-center rounded-xl border border-dashed border-current/20 text-xs opacity-60"
                >
                  Add a banner image to make your event stand out.
                </div>
              )}

              <span
                className="inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: form.primaryColor }}
              >
                {event.category || "Upcoming event"}
              </span>

              <h1 className="mt-4 max-w-xl wrap-break-word text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                {headline}
              </h1>

              <p className="mt-3 max-w-lg wrap-break-word text-sm leading-relaxed opacity-70">
                {subheadline}
              </p>

              <button
                type="button"
                className="mt-6 rounded-full px-5 py-3 text-xs font-bold text-white"
                style={{ backgroundColor: form.primaryColor }}
              >
                Register for event
              </button>
            </div>

            {/* Event Details */}
            <div className="grid grid-cols-1 gap-3 border-b border-black/5 p-5 sm:grid-cols-3 sm:px-8">
              <div className="flex items-center gap-2">
                <CalendarDays size={16} style={{ color: form.primaryColor }} />
                <div>
                  <p className="text-[10px] text-gray-400">Event date</p>
                  <p className="text-xs font-bold text-[#171717]">
                    {formatDate(event.eventDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Clock3 size={16} style={{ color: form.primaryColor }} />
                <div>
                  <p className="text-[10px] text-gray-400">Time</p>
                  <p className="text-xs font-bold text-[#171717]">
                    {event.startTime || "To be announced"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Monitor size={16} style={{ color: form.primaryColor }} />
                <div>
                  <p className="text-[10px] text-gray-400">Location</p>
                  <p className="text-xs font-bold text-[#171717]">
                    {event.isOnline ? "Online event" : event.location || "TBA"}
                  </p>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="px-5 py-8 sm:px-8 sm:py-10">
              <p
                className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em]"
                style={{ color: form.primaryColor }}
              >
                About the event
              </p>

              <h2 className="mb-3 text-xl font-black text-[#171717]">
                What to expect
              </h2>

              <p className="whitespace-pre-wrap wrap-break-words text-sm leading-7 text-gray-600">
                {form.aboutText ||
                  "Your event information will appear here. Tell your visitors about the experience, activities and benefits of attending."}
              </p>
            </div>

            {/* Footer */}
            <div
              className="px-5 py-5 text-center text-[10px] font-medium"
              style={{
                backgroundColor: isModern ? "#111111" : "#DAF7EC",
                color: isModern ? "#FFFFFF" : "#171717",
              }}
            >
              Powered by EventFlow
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
