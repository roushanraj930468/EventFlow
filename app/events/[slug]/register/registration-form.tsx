"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type FormField = {
  id: string;
  label: string;
  fieldType: string;
  isRequired: boolean;
  options: string[];
};

type Ticket = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  capacity: number;
  soldCount: number;
};

type Props = {
  slug: string;
  fields: FormField[];
  tickets: Ticket[];
  onSuccess?: () => void;
};

export default function RegistrationForm({
  slug,
  fields,
  tickets,
  onSuccess,
}: Props) {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [ticketCategoryId, setTicketCategoryId] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const availableTickets = tickets.filter(
    (ticket) => ticket.soldCount < ticket.capacity
  );

  function updateAnswer(fieldId: string, value: string) {
    setAnswers((current) => ({
      ...current,
      [fieldId]: value,
    }));
  }


  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (tickets.length > 0 && !ticketCategoryId) {
      setError("Please select a ticket category.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `/api/public/events/${slug}/registrations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            email,
            phone,
            ticketCategoryId: ticketCategoryId || null,
            answers: fields.map((field) => ({
              formFieldId: field.id,
              value: answers[field.id] ?? "",
            })),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed.");
      }

      const registration = result.registration;
      const payment = registration.payments?.[0];

      // Paid ticket: redirect to the payment page.
      if (payment) {
        router.push(
          `/events/${slug}/register/payment/${payment.id}`
        );
        return;
      }

      // Free ticket: show registration success.
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/events/${slug}/register/success`);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }


  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7 rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-8"
    >
      <div>
        <h2 className="text-xl font-bold text-[#171717]">
          Complete your registration
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Fill in your details to reserve your spot.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-[#171717]">Personal details</h3>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Full name *
          </label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#FF5A36]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Email address *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#FF5A36]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Phone number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#FF5A36]"
          />
        </div>
      </div>

      {tickets.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-[#171717]">Select a ticket *</h3>

          {availableTickets.length === 0 ? (
            <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
              Sorry, all tickets are sold out.
            </p>
          ) : (
            availableTickets.map((ticket) => (
              <label
                key={ticket.id}
                className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 ${ticketCategoryId === ticket.id
                    ? "border-[#FF5A36] bg-[#FFF5F1]"
                    : "border-gray-200"
                  }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="ticket"
                    value={ticket.id}
                    checked={ticketCategoryId === ticket.id}
                    onChange={() => setTicketCategoryId(ticket.id)}
                    className="mt-1 accent-[#FF5A36]"
                  />

                  <div>
                    <p className="font-semibold">{ticket.name}</p>
                    {ticket.description && (
                      <p className="mt-1 text-sm text-gray-500">
                        {ticket.description}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">
                      {ticket.capacity - ticket.soldCount} spots remaining
                    </p>
                  </div>
                </div>

                <span className="shrink-0 font-bold">
                  {ticket.price === 0
                    ? "Free"
                    : `₹${ticket.price.toLocaleString("en-IN")}`}
                </span>
              </label>
            ))
          )}
        </div>
      )}

      {fields.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-[#171717]">
            Additional information
          </h3>

          {fields.map((field) => (
            <div key={field.id}>
              <label className="mb-1.5 block text-sm font-medium">
                {field.label} {field.isRequired && "*"}
              </label>

              {field.fieldType === "DROPDOWN" ? (
                <select
                  required={field.isRequired}
                  value={answers[field.id] ?? ""}
                  onChange={(e) => updateAnswer(field.id, e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#FF5A36]"
                >
                  <option value="">Select an option</option>
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.fieldType === "TEXTAREA" ? (
                <textarea
                  required={field.isRequired}
                  value={answers[field.id] ?? ""}
                  onChange={(e) => updateAnswer(field.id, e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#FF5A36]"
                />
              ) : field.fieldType === "CHECKBOX" ? (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={answers[field.id] === "true"}
                    onChange={(e) =>
                      updateAnswer(field.id, String(e.target.checked))
                    }
                    required={field.isRequired}
                    className="accent-[#FF5A36]"
                  />
                  Yes
                </label>
              ) : (
                <input
                  required={field.isRequired}
                  type={
                    field.fieldType === "EMAIL"
                      ? "email"
                      : field.fieldType === "NUMBER"
                        ? "number"
                        : "text"
                  }
                  value={answers[field.id] ?? ""}
                  onChange={(e) => updateAnswer(field.id, e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#FF5A36]"
                />
              )}
            </div>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || (tickets.length > 0 && availableTickets.length === 0)}
        className="w-full rounded-xl bg-[#FF5A36] px-5 py-3.5 font-semibold text-white transition hover:bg-[#e94c2d] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Submitting..." : "Complete registration"}
      </button>

      <p className="text-center text-xs text-gray-400">
        By registering, you agree to provide accurate information.
      </p>
    </form>
  );
}