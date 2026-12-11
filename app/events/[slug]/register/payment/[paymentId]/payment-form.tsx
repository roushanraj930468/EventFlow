
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Copy, CheckCircle2, Loader2, QrCode } from "lucide-react";

type PaymentDetails = {
  payment: {
    id: string;
    amount: string;
    currency: string;
    status: string;
  };
  registrationStatus: string;
  event: {
    title: string;
    upiId: string;
    qrCodeUrl: string;
  };
};

export default function PaymentForm({
  slug,
  paymentId,
}: {
  slug: string;
  paymentId: string;
}) {
  const [details, setDetails] = useState<PaymentDetails | null>(null);
  const [utrNumber, setUtrNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPayment() {
      try {
        const response = await fetch(
          `/api/public/payments/${paymentId}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load payment.");
        }

        if (active) {
          setDetails(result);
          setSubmitted(result.payment.status === "SUBMITTED");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load payment details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPayment();

    return () => {
      active = false;
    };
  }, [paymentId]);

  async function copyUpiId() {
    if (!details) return;

    try {
      await navigator.clipboard.writeText(details.event.upiId);
      setCopied(true);
    } catch {
      setError("Unable to copy UPI ID. Please copy it manually.");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!/^[a-zA-Z0-9]{6,30}$/.test(utrNumber.trim())) {
      setError("Please enter a valid transaction reference number.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `/api/public/payments/${paymentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            utrNumber: utrNumber.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit payment.");
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <Loader2 className="animate-spin text-[#FF5A36]" size={30} />
      </div>
    );
  }

  if (error && !details) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!details) return null;

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#171717]">
          Complete your payment
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          {details.event.title}
        </p>
      </div>

      <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
        <div className="text-center">
          <p className="text-sm text-gray-500">Amount to pay</p>
          <h2 className="mt-1 text-4xl font-bold text-[#171717]">
            {new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: details.payment.currency,
            }).format(Number(details.payment.amount))}
          </h2>
        </div>

        <div className="mt-6 rounded-2xl bg-[#F7F6F0] p-5 text-center">
          <div className="mb-3 flex items-center justify-center gap-2">
            <QrCode size={19} className="text-[#18734F]" />
            <h3 className="font-semibold text-[#171717]">
              Scan QR code to pay
            </h3>
          </div>

          <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-xl bg-white p-2">
            <Image
              src={details.event.qrCodeUrl}
              alt="Organizer UPI QR code"
              width={210}
              height={210}
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>

          <p className="mt-3 text-xs text-gray-500">
            Scan using your preferred UPI application.
          </p>
        </div>

        <div className="mt-5">
          <p className="text-sm font-semibold text-[#171717]">
            Organizer UPI ID
          </p>

          <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#E9E5D9] bg-[#F7F6F0] px-4 py-3">
            <span className="break-all text-sm font-medium text-[#171717]">
              {details.event.upiId}
            </span>

            <button
              type="button"
              onClick={copyUpiId}
              className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#FF5A36]"
            >
              {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>

      {submitted ? (
        <div className="rounded-3xl border border-[#B8E8D2] bg-[#DAF7EC] p-6 text-center">
          <CheckCircle2
            size={35}
            className="mx-auto text-[#18734F]"
          />
          <h2 className="mt-3 text-lg font-bold text-[#171717]">
            Payment details submitted!
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Your transaction reference has been submitted.
            The organizer will verify your payment before confirming
            your registration.
          </p>
          <p className="mt-3 text-xs text-gray-500">
            Registration status: Pending payment verification
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm"
        >
          <h3 className="font-bold text-[#171717]">
            Confirm your payment
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            After completing your UPI payment, enter the UTR or
            transaction reference number below.
          </p>

          <label className="mb-2 mt-5 block text-sm font-semibold text-[#171717]">
            UTR / Transaction reference number
          </label>

          <input
            value={utrNumber}
            onChange={(e) => setUtrNumber(e.target.value)}
            placeholder="Enter your transaction reference"
            maxLength={30}
            required
            className="w-full rounded-xl border border-[#E9E5D9] bg-[#F7F6F0] px-4 py-3 text-sm outline-none focus:border-[#FF5A36]"
          />

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A36] px-5 py-3.5 font-semibold text-white transition hover:bg-[#E94B29] disabled:opacity-60"
          >
            {submitting && (
              <Loader2 size={17} className="animate-spin" />
            )}
            {submitting ? "Submitting..." : "Submit payment details"}
          </button>

          <p className="mt-4 text-center text-xs text-gray-400">
            Do not submit payment details until you have completed
            the actual payment.
          </p>
        </form>
      )}

      <div className="text-center">
        <a
          href={`/events/${slug}`}
          className="text-sm font-semibold text-[#FF5A36] hover:underline"
        >
          Back to event
        </a>
      </div>
    </div>
  );
}
