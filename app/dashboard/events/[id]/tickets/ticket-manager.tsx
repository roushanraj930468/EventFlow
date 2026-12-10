
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Loader2,
  Pencil,
  Plus,
  Save,
  Ticket,
  Trash2,
  X,
} from "lucide-react";

type TicketCategory = {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  capacity: number;
  soldCount: number;
};

type TicketDraft = {
  name: string;
  description: string;
  price: string;
  capacity: string;
};

const emptyDraft: TicketDraft = {
  name: "",
  description: "",
  price: "0",
  capacity: "100",
};

export default function TicketManager({
  eventId,
  eventTitle,
}: {
  eventId: string;
  eventTitle: string;
}) {
  const baseUrl = `/api/events/${eventId}/ticket-categories`;

  const [tickets, setTickets] = useState<TicketCategory[]>([]);
  const [draft, setDraft] = useState<TicketDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const totalCapacity = tickets.reduce(
    (sum, ticket) => sum + ticket.capacity,
    0
  );

  const totalSold = tickets.reduce(
    (sum, ticket) => sum + ticket.soldCount,
    0
  );

  const totalRevenue = tickets.reduce(
    (sum, ticket) =>
      sum + Number(ticket.price) * ticket.soldCount,
    0
  );

  // Initial data fetching
  useEffect(() => {
    let active = true;

    async function fetchTickets() {
      try {
        const response = await fetch(baseUrl, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load tickets."
          );
        }

        if (active) {
          setTickets(result.tickets);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load tickets."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchTickets();

    return () => {
      active = false;
    };
  }, [baseUrl]);

  // Refresh ticket list after create, edit or delete
  const loadTickets = async () => {
    const response = await fetch(baseUrl, {
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Unable to refresh tickets."
      );
    }

    setTickets(result.tickets);
  };

  const resetDraft = () => {
    setDraft(emptyDraft);
    setEditingId(null);
  };

  const updateDraft = (key: keyof TicketDraft, value: string) => {
    setDraft((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const startEditing = (ticket: TicketCategory) => {
    setEditingId(ticket.id);

    setDraft({
      name: ticket.name,
      description: ticket.description || "",
      price: String(ticket.price),
      capacity: String(ticket.capacity),
    });

    setError("");
    setSuccess("");
  };

  const saveTicket = async () => {
    setError("");
    setSuccess("");

    const name = draft.name.trim();
    const price = Number(draft.price);
    const capacity = Number(draft.capacity);

    if (name.length < 2) {
      setError("Ticket name must contain at least 2 characters.");
      return;
    }

    if (
      draft.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid ticket price.");
      return;
    }

    if (
      draft.capacity.trim() === "" ||
      !Number.isInteger(capacity) ||
      capacity < 1
    ) {
      setError("Capacity must be a whole number greater than zero.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        editingId ? `${baseUrl}/${editingId}` : baseUrl,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description: draft.description.trim(),
            price,
            capacity,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to save ticket category."
        );
      }

      const wasEditing = Boolean(editingId);

      resetDraft();
      await loadTickets();

      setSuccess(
        wasEditing
          ? "Ticket category updated successfully."
          : "Ticket category created successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save ticket category."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteTicket = async (ticketId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket category?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      setDeletingId(ticketId);

      const response = await fetch(`${baseUrl}/${ticketId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to delete ticket."
        );
      }

      if (editingId === ticketId) {
        resetDraft();
      }

      await loadTickets();
      setSuccess("Ticket category deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete ticket."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F6F0]">
        <Loader2 size={22} className="animate-spin" />
        <span className="ml-2 text-sm text-gray-500">
          Loading ticket categories...
        </span>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F6F0] text-[#171717]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard/events"
              aria-label="Back to events"
              className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
            >
              <ArrowLeft size={18} />
            </Link>

            <div className="min-w-0">
              <h1 className="text-sm font-black">
                Ticket Management
              </h1>
              <p className="truncate text-[11px] text-gray-500">
                {eventTitle}
              </p>
            </div>
          </div>

          <Link
            href={`/dashboard/events/${eventId}/builder`}
            className="hidden rounded-full border border-black/10 px-4 py-2 text-xs font-bold hover:bg-gray-50 sm:inline-flex"
          >
            Landing Page
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Page heading */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">
            Event configuration
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight">
            Ticket categories<span className="text-[#FF5A36]">.</span>
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Manage ticket types, prices and available capacity.
          </p>
        </div>

        {/* Stats */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard
            label="Total capacity"
            value={totalCapacity.toLocaleString("en-IN")}
            icon={<Ticket size={18} />}
          />

          <StatCard
            label="Tickets sold"
            value={totalSold.toLocaleString("en-IN")}
            icon={<Check size={18} />}
          />

          <StatCard
            label="Sales value"
            value={`₹${totalRevenue.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}`}
            icon={<Save size={18} />}
          />
        </section>

        {/* Add / Edit form */}
        <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#DAF7EC] p-2.5">
              {editingId ? <Pencil size={18} /> : <Plus size={18} />}
            </div>

            <div>
              <h3 className="text-sm font-bold">
                {editingId ? "Edit ticket category" : "Create ticket category"}
              </h3>
              <p className="text-[11px] text-gray-500">
                Configure the ticket details below.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold">
                Ticket name *
              </label>
              <input
                value={draft.name}
                onChange={(e) => updateDraft("name", e.target.value)}
                maxLength={80}
                placeholder="e.g. Early Bird"
                className="w-full rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold">
                Ticket price (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.price}
                onChange={(e) => updateDraft("price", e.target.value)}
                placeholder="499"
                className="w-full rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold">
                Total capacity *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={draft.capacity}
                onChange={(e) =>
                  updateDraft("capacity", e.target.value)
                }
                placeholder="100"
                className="w-full rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold">
                Description
              </label>
              <input
                value={draft.description}
                onChange={(e) =>
                  updateDraft("description", e.target.value)
                }
                maxLength={300}
                placeholder="What does this ticket include?"
                className="w-full rounded-xl border border-black/10 px-3.5 py-3 text-sm outline-none focus:border-[#FF5A36]"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-xs text-red-600">
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="mt-4 flex items-center gap-2 text-xs text-green-700"
            >
              <Check size={15} />
              {success}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            {editingId && (
              <button
                type="button"
                onClick={resetDraft}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-5 py-3 text-xs font-bold hover:bg-gray-50"
              >
                <X size={15} />
                Cancel
              </button>
            )}

            <button
              type="button"
              onClick={() => void saveTicket()}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-5 py-3 text-xs font-bold text-white hover:bg-[#e94a28] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {saving
                ? "Saving..."
                : editingId
                  ? "Update ticket"
                  : "Create ticket"}
            </button>
          </div>
        </section>

        {/* Ticket list */}
        <section className="rounded-2xl border border-black/5 bg-white p-4 sm:p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">Your ticket categories</h3>
              <p className="mt-1 text-[11px] text-gray-500">
                {tickets.length} categories configured
              </p>
            </div>
          </div>

          {tickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/15 px-4 py-10 text-center">
              <Ticket size={30} className="mx-auto mb-3 text-gray-400" />
              <p className="text-sm font-bold">
                No ticket categories yet
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Create your first ticket category using the form above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => {
                const available = Math.max(
                  0,
                  ticket.capacity - ticket.soldCount
                );

                const percentage =
                  ticket.capacity > 0
                    ? Math.min(
                        100,
                        (ticket.soldCount / ticket.capacity) * 100
                      )
                    : 0;

                return (
                  <article
                    key={ticket.id}
                    className="rounded-xl border border-black/5 p-4"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold">
                            {ticket.name}
                          </h4>

                          {available === 0 && (
                            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[9px] font-bold text-red-600">
                              SOLD OUT
                            </span>
                          )}
                        </div>

                        {ticket.description && (
                          <p className="mt-1 text-xs text-gray-500">
                            {ticket.description}
                          </p>
                        )}

                        <p className="mt-3 text-xl font-black">
                          ₹
                          {Number(ticket.price).toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditing(ticket)}
                          aria-label={`Edit ${ticket.name}`}
                          className="rounded-lg p-2 text-gray-500 hover:bg-[#DAF7EC] hover:text-black"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void deleteTicket(ticket.id)}
                          disabled={deletingId === ticket.id}
                          aria-label={`Delete ${ticket.name}`}
                          className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          {deletingId === ticket.id ? (
                            <Loader2
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-2 flex items-center justify-between text-[11px]">
                        <span className="text-gray-500">
                          {ticket.soldCount} sold
                        </span>
                        <span className="font-semibold">
                          {available} available / {ticket.capacity}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-[#16A36A] transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-4">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#DAF7EC]">
        {icon}
      </div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-black tabular-nums">{value}</p>
    </div>
  );
}
