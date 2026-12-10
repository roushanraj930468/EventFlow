
"use client";

import { useState } from "react";
import {
  Building2,
  Check,
  Loader2,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

type Organization = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  description: string | null;
  logo: string | null;
};

export default function SettingsPage({
  organization,
}: {
  organization: Organization;
}) {
  const [form, setForm] = useState({
    name: organization.name,
    phone: organization.phone || "",
    description: organization.description || "",
    logo: organization.logo || "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/organization/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          phone: form.phone || null,
          description: form.description || null,
          logo: form.logo || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save settings.");
      }

      setForm({
        name: result.organization.name,
        phone: result.organization.phone || "",
        description: result.organization.description || "",
        logo: result.organization.logo || "",
      });

      setMessage("Your organization profile has been updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const initials = form.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  const inputClass =
    "w-full rounded-xl border border-[#E8E6DF] bg-white px-4 py-3 text-sm text-[#252720] outline-none transition placeholder:text-[#AAA99F] focus:border-[#A7CDBB] focus:ring-4 focus:ring-[#DAF7EC]/50 disabled:bg-[#F8F7F3]";

  return (
    <div className="min-h-screen bg-[#F7F6F0] px-4 py-7 text-[#252720] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto w-full">

        {/* Page heading */}
        <div className="mb-6">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A8A7E]">
            Workspace / Preferences
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Settings<span className="text-[#FF5A36]">.</span>
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#77786F]">
            Manage your organization profile and account information.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">

          {/* Left information panel */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[#EAE8E0] bg-white p-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DAF7EC] text-lg font-bold text-[#27684E]">
                {initials || "EF"}
              </div>

              <h2 className="mt-4 wrap-break-word text-base font-semibold">
                {form.name}
              </h2>

              <p className="mt-1 break-all text-xs text-[#85857B]">
                {organization.email}
              </p>

              <div className="mt-4 flex items-center gap-2 border-t border-[#F0EFE9] pt-4 text-xs font-medium text-[#36765A]">
                <ShieldCheck size={15} />
                Verified workspace
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAE8E0] bg-[#F0F4EB] p-5">
              <Building2 size={19} className="text-[#5D806C]" />

              <h3 className="mt-3 text-sm font-semibold">
                Organization profile
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#77786F]">
                Keep your organization information accurate for your event
                participants.
              </p>
            </div>
          </aside>

          {/* Main settings form */}
          <div className="space-y-5">

            <form
              onSubmit={handleSave}
              className="overflow-hidden rounded-2xl border border-[#EAE8E0] bg-white"
            >
              <div className="border-b border-[#F0EFE9] px-5 py-5 sm:px-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#DAF7EC] p-2.5 text-[#36765A]">
                    <Building2 size={19} />
                  </div>

                  <div>
                    <h2 className="text-base font-semibold">
                      Organization details
                    </h2>
                    <p className="mt-0.5 text-xs text-[#85857B]">
                      Your public workspace identity.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-5 sm:p-7">

                {/* Organization name */}
                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Organization name <span className="text-[#FF5A36]">*</span>
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter organization name"
                    className={inputClass}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Registered email
                  </label>

                  <input
                    value={organization.email}
                    disabled
                    className={inputClass}
                  />

                  <p className="mt-2 text-[11px] text-[#96968C]">
                    Your registered login email cannot be changed here.
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Contact number
                  </label>

                  <input
                    type="tel"
                    maxLength={20}
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    About your organization
                  </label>

                  <textarea
                    rows={4}
                    maxLength={500}
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    placeholder="Tell participants about your organization..."
                    className={`${inputClass} resize-none`}
                  />

                  <p className="mt-1 text-right text-[10px] text-[#96968C]">
                    {form.description.length}/500
                  </p>
                </div>

                {/* Logo URL */}
                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Organization logo URL
                  </label>

                  <input
                    type="url"
                    value={form.logo}
                    onChange={(e) => updateField("logo", e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className={inputClass}
                  />

                  <p className="mt-2 text-[11px] text-[#96968C]">
                    Enter a publicly accessible image URL.
                  </p>
                </div>

                {/* Messages */}
                {message && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#EAF7EF] p-3 text-sm text-[#28744F]">
                    <Check size={17} />
                    {message}
                  </div>
                )}

                {error && (
                  <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {/* Save */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#F0EFE9] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] text-[#96968C]">
                    Your changes are saved to your workspace.
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#252720] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#414339] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}

                    {loading ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </div>
            </form>

            {/* Account information */}
            <section className="rounded-2xl border border-[#EAE8E0] bg-white p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#FFF0E9] p-2.5 text-[#D85C3E]">
                  <UserRound size={19} />
                </div>

                <div>
                  <h2 className="text-base font-semibold">
                    Account information
                  </h2>
                  <p className="mt-0.5 text-xs text-[#85857B]">
                    Your EventFlow login identity.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col justify-between gap-2 border-t border-[#F0EFE9] pt-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold">Account email</p>
                  <p className="mt-1 text-xs text-[#85857B]">
                    {organization.email}
                  </p>
                </div>

                <span className="w-fit rounded-full bg-[#F1F2ED] px-3 py-1.5 text-[10px] font-semibold text-[#6E7167]">
                  Active account
                </span>
              </div>
            </section>

            <p className="pb-5 text-center text-[10px] text-[#A3A196]">
              EventFlow Workspace · © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
