
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Upload, QrCode, Loader2, CheckCircle2 } from "lucide-react";

export default function PaymentSettingsForm({
  eventId,
}: {
  eventId: string;
}) {
  const [upiId, setUpiId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load existing payment settings
  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const response = await fetch(
          `/api/events/${eventId}/payment-settings`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load settings");
        }

        if (!active) return;

        setUpiId(result.upiId || "");
        setPreview(result.qrCodeUrl || null);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load settings"
          );
        }
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, [eventId]);

  // Revoke temporary preview URLs when replaced or when component unmounts
  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function handleFileChange(selectedFile: File | undefined) {
    if (!selectedFile) return;

    setError("");
    setSaved(false);

    if (!["image/png", "image/jpeg", "image/webp"].includes(selectedFile.type)) {
      setError("Only PNG, JPG and WebP images are allowed.");
      return;
    }

    if (selectedFile.size > 2 * 1024 * 1024) {
      setError("QR image must be smaller than 2 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);

    setFile(selectedFile);
    setPreview(previewUrl);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (!upiId.trim()) {
      setError("Please enter your UPI ID.");
      return;
    }

    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(upiId.trim())) {
      setError("Please enter a valid UPI ID.");
      return;
    }

    if (!file && !preview) {
      setError("Please upload your UPI QR code.");
      return;
    }

    if (!file) {
      setError("Please upload a new QR image to save these settings.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("upiId", upiId.trim());
      formData.append("qrCode", file);

      const response = await fetch(
        `/api/events/${eventId}/payment-settings`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save settings");
      }

      setSaved(true);
      setFile(null);

      // Refresh the signed URL for the saved QR
      const settingsResponse = await fetch(
        `/api/events/${eventId}/payment-settings`
      );

      const settings = await settingsResponse.json();

      if (settingsResponse.ok) {
        setPreview(settings.qrCodeUrl || null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div>
        <label className="mb-2 block text-sm font-bold text-[#171717]">
          UPI ID
        </label>

        <input
          value={upiId}
          onChange={(e) => {
            setUpiId(e.target.value);
            setSaved(false);
          }}
          placeholder="yourname@okaxis"
          className="w-full rounded-xl border border-[#E9E5D9] bg-[#F7F6F0] px-4 py-3 text-sm text-[#171717] outline-none transition focus:border-[#FF5A36] focus:ring-2 focus:ring-[#FF5A36]/10"
        />

        <p className="mt-2 text-xs text-gray-400">
          Enter the UPI ID where you want to receive ticket payments.
        </p>
      </div>

      <div>
        <label className="mb-3 block text-sm font-bold text-[#171717]">
          UPI QR Code
        </label>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E5DFD2] bg-[#F7F6F0] px-5 py-8 transition hover:border-[#FF5A36]">
          {preview ? (
            <Image
              src={preview}
              alt="UPI QR preview"
              width={176}
              height={176}
              unoptimized
              className="h-44 w-44 rounded-xl bg-white object-contain p-2"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DAF7EC] text-[#18734F]">
              <QrCode size={30} />
            </div>
          )}

          <div className="mt-4 flex items-center gap-2 text-sm font-bold text-[#171717]">
            <Upload size={16} />
            {preview ? "Replace QR image" : "Upload QR image"}
          </div>

          <p className="mt-2 text-xs text-gray-400">
            PNG, JPG or WebP · Maximum 2 MB
          </p>

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {saved && (
        <p className="flex items-center gap-2 text-sm font-semibold text-[#18734F]">
          <CheckCircle2 size={17} />
          Payment settings saved successfully.
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A36] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#E94B29] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {loading && <Loader2 size={17} className="animate-spin" />}
        {loading ? "Saving..." : "Save payment settings"}
      </button>
    </form>
  );
}
