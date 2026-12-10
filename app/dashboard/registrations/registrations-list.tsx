
"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Download,
  Users,
  CheckCircle2,
  Clock3,
  Loader2,
  FileSpreadsheet,
  CalendarDays,
  X,
  Mail,
  Phone,
  Ticket,
  ArrowUpRight,
  UserRound,
  Filter,
} from "lucide-react";

type Registration = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  status: string;
  createdAt: string;
  event: {
    id: string;
    title: string;
    slug: string;
  };
  ticketCategory: {
    id: string;
    name: string;
    price: number | string;
  } | null;
  answers: {
    id: string;
    fieldLabel: string;
    value: string;
  }[];
};

type EventOption = {
  id: string;
  title: string;
};

type Stats = {
  total: number;
  confirmed: number;
  pending: number;
};

export default function RegistrationsList() {
  const [selectedRegistration, setSelectedRegistration] =
    useState<Registration | null>(null);

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<EventOption[]>([]);

  const [stats, setStats] = useState<Stats>({
    total: 0,
    confirmed: 0,
    pending: 0,
  });

  const [search, setSearch] = useState("");
  const [eventId, setEventId] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchRegistrations() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          search,
          eventId,
          status,
        });

        const response = await fetch(
          `/api/registrations?${params.toString()}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load registrations."
          );
        }

        if (active) {
          setRegistrations(result.registrations);
          setEvents(result.events);
          setStats(result.stats);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchRegistrations();

    return () => {
      active = false;
    };
  }, [search, eventId, status]);

  function exportCSV() {
    if (registrations.length === 0) return;

    const headers = [
      "Participant Name",
      "Email",
      "Phone",
      "Event",
      "Ticket Category",
      "Ticket Price",
      "Registration Status",
      "Registration Date",
      "Additional Answers",
    ];

    const rows = registrations.map((registration) => [
      registration.fullName,
      registration.email,
      registration.phone || "",
      registration.event.title,
      registration.ticketCategory?.name || "No ticket",
      registration.ticketCategory
        ? String(registration.ticketCategory.price)
        : "0",
      registration.status,
      new Date(registration.createdAt).toLocaleString("en-IN"),
      registration.answers
        .map((answer) => `${answer.fieldLabel}: ${answer.value}`)
        .join("; "),
    ]);

    const escapeCSV = (value: string) =>
      `"${value.replace(/"/g, '""')}"`;

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) => escapeCSV(String(value))).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "eventflow-registrations.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  function getStatusStyle(value: string) {
    if (value === "CONFIRMED") {
      return "bg-[#DAF7EC] text-[#18734F] border-[#B8EBD6]";
    }

    if (value === "PENDING_PAYMENT") {
      return "bg-[#FFF2D5] text-[#946200] border-[#F5DEAC]";
    }

    return "bg-gray-100 text-gray-600 border-gray-200";
  }

  const statCards = [
    {
      label: "Total registrations",
      value: stats.total,
      icon: Users,
      iconColor: "text-[#18734F]",
      iconBackground: "bg-[#DAF7EC]",
      description: "All participants",
    },
    {
      label: "Confirmed",
      value: stats.confirmed,
      icon: CheckCircle2,
      iconColor: "text-[#536B00]",
      iconBackground: "bg-[#E8FF78]",
      description: "Successfully registered",
    },
    {
      label: "Pending payment",
      value: stats.pending,
      icon: Clock3,
      iconColor: "text-[#B66A17]",
      iconBackground: "bg-[#FFF0D9]",
      description: "Awaiting payment",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="group rounded-2xl border border-[#EAE8E0] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/[0.03]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500">
                    {card.label}
                  </p>

                  <p className="mt-4 text-3xl font-black tracking-tight text-[#171717]">
                    {card.value.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-1.5 text-[11px] text-gray-400">
                    {card.description}
                  </p>
                </div>

                <div
                  className={`rounded-xl p-3 ${card.iconBackground} ${card.iconColor}`}
                >
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Registration Panel */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE8E0] bg-white shadow-[0_4px_25px_rgba(0,0,0,0.025)]">

        {/* Panel Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DAF7EC] text-[#18734F]">
                <Users size={17} />
              </div>

              <h2 className="text-base font-black tracking-tight text-[#171717]">
                All participants
              </h2>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              View and manage all your event attendees.
            </p>
          </div>

          <button
            type="button"
            onClick={exportCSV}
            disabled={registrations.length === 0 || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#FF5A36] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={15} />
            Export CSV
            <ArrowUpRight size={13} />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="border-b border-gray-100 bg-[#FCFCFA] p-5 sm:px-7">
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
            <Filter size={13} />
            Filter participants
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(220px,1fr)_220px_190px]">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-xl border border-[#E8E6DE] bg-white py-3 pl-10 pr-4 text-sm text-[#171717] outline-none transition placeholder:text-gray-400 focus:border-[#FF5A36] focus:ring-4 focus:ring-[#FF5A36]/10"
              />
            </div>

            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="rounded-xl border border-[#E8E6DE] bg-white px-4 py-3 text-sm text-[#171717] outline-none transition focus:border-[#FF5A36] focus:ring-4 focus:ring-[#FF5A36]/10"
            >
              <option value="ALL">All events</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-xl border border-[#E8E6DE] bg-white px-4 py-3 text-sm text-[#171717] outline-none transition focus:border-[#FF5A36] focus:ring-4 focus:ring-[#FF5A36]/10"
            >
              <option value="ALL">All statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PENDING_PAYMENT">Pending payment</option>
            </select>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              <span className="font-bold text-[#171717]">
                {registrations.length}
              </span>{" "}
              registrations found
            </p>

            {(search || eventId !== "ALL" || status !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setEventId("ALL");
                  setStatus("ALL");
                }}
                className="text-xs font-semibold text-[#FF5A36] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="m-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <Loader2 size={25} className="animate-spin text-[#FF5A36]" />
            <p className="text-xs font-medium text-gray-500">
              Loading registrations...
            </p>
          </div>
        ) : registrations.length === 0 ? (
          <div className="flex min-h-80 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DAF7EC] text-[#18734F]">
              <FileSpreadsheet size={28} />
            </div>

            <h3 className="mt-5 text-lg font-black text-[#171717]">
              No registrations found
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Participants who register for your published events will
              appear here. Try changing your filters.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#F7F6F0]">
                  <tr className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
                    <th className="px-6 py-4">Participant</th>
                    <th className="px-5 py-4">Event</th>
                    <th className="px-5 py-4">Ticket</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Registered on</th>
                    <th className="px-5 py-4"></th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {registrations.map((registration) => (
                    <tr
                      key={registration.id}
                      tabIndex={0}
                      onClick={() => setSelectedRegistration(registration)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedRegistration(registration);
                        }
                      }}
                      className="cursor-pointer transition-colors hover:bg-[#F8FBF8] focus:bg-[#F8FBF8] focus:outline-none"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DAF7EC] text-sm font-black text-[#18734F]">
                            {registration.fullName
                              .split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#171717]">
                              {registration.fullName}
                            </p>
                            <p className="mt-1 max-w-52 truncate text-xs text-gray-500">
                              {registration.email}
                            </p>
                            {registration.phone && (
                              <p className="mt-1 text-[11px] text-gray-400">
                                {registration.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        <p className="max-w-48 truncate text-sm font-semibold text-[#171717]">
                          {registration.event.title}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-sm font-semibold text-[#171717]">
                          {registration.ticketCategory?.name || "No ticket"}
                        </p>
                        {registration.ticketCategory && (
                          <p className="mt-1 text-xs text-gray-500">
                            {Number(registration.ticketCategory.price) === 0
                              ? "Free"
                              : `₹${Number(registration.ticketCategory.price).toLocaleString("en-IN")}`}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(registration.status)}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {registration.status.replace("_", " ")}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-xs text-gray-500">
                        {formatDate(registration.createdAt)}
                      </td>

                      <td className="px-5 py-5">
                        <ArrowUpRight
                          size={16}
                          className="text-gray-300"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {registrations.map((registration) => (
                <button
                  key={registration.id}
                  type="button"
                  onClick={() => setSelectedRegistration(registration)}
                  className="w-full rounded-2xl border border-[#EAE8E0] bg-white p-4 text-left transition hover:border-[#FF5A36]/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DAF7EC] text-xs font-black text-[#18734F]">
                        {registration.fullName
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#171717]">
                          {registration.fullName}
                        </p>
                        <p className="mt-1 break-all text-xs text-gray-500">
                          {registration.email}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-bold ${getStatusStyle(registration.status)}`}
                    >
                      {registration.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-xs">
                    <p className="flex justify-between gap-3">
                      <span className="text-gray-400">Event</span>
                      <span className="text-right font-semibold text-[#171717]">
                        {registration.event.title}
                      </span>
                    </p>

                    <p className="flex justify-between gap-3">
                      <span className="text-gray-400">Ticket</span>
                      <span className="font-semibold text-[#171717]">
                        {registration.ticketCategory?.name || "No ticket"}
                      </span>
                    </p>

                    <p className="flex justify-between gap-3">
                      <span className="text-gray-400">Registered</span>
                      <span className="text-right text-gray-600">
                        {formatDate(registration.createdAt)}
                      </span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Participant Details Modal */}
      {selectedRegistration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedRegistration(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="participant-modal-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-black/5 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="relative overflow-hidden bg-[#171717] px-6 py-7 text-white sm:px-8">
              <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#FF5A36]/20 blur-3xl" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8FF78]">
                    Participant details
                  </p>

                  <h2
                    id="participant-modal-title"
                    className="mt-3 text-2xl font-black tracking-tight"
                  >
                    {selectedRegistration.fullName}
                  </h2>

                  <p className="mt-2 text-xs text-white/50">
                    Registration information
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRegistration(null)}
                  aria-label="Close participant details"
                  className="rounded-xl border border-white/10 bg-white/10 p-2 text-white transition hover:bg-white/20"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-7">

              {/* Contact */}
              <div className="rounded-2xl border border-gray-100 bg-[#FCFCFA] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
                  Contact information
                </p>

                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#DAF7EC] p-2.5 text-[#18734F]">
                      <Mail size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400">Email address</p>
                      <p className="break-all text-sm font-semibold text-[#171717]">
                        {selectedRegistration.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#FFF0E9] p-2.5 text-[#FF5A36]">
                      <Phone size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">Phone number</p>
                      <p className="text-sm font-semibold text-[#171717]">
                        {selectedRegistration.phone || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Details */}
              <div className="rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-[#FF5A36]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
                    Event information
                  </p>
                </div>

                <h3 className="mt-4 text-base font-bold text-[#171717]">
                  {selectedRegistration.event.title}
                </h3>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-gray-400">Ticket category</p>
                    <p className="mt-1 text-sm font-semibold text-[#171717]">
                      {selectedRegistration.ticketCategory?.name || "No ticket"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-400">Ticket price</p>
                    <p className="mt-1 text-sm font-semibold text-[#171717]">
                      {selectedRegistration.ticketCategory
                        ? Number(selectedRegistration.ticketCategory.price) === 0
                          ? "Free"
                          : `₹${Number(selectedRegistration.ticketCategory.price).toLocaleString("en-IN")}`
                        : "—"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-xs text-gray-400">Registration status</span>
                  <span
                    className={`rounded-full border px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(selectedRegistration.status)}`}
                  >
                    {selectedRegistration.status.replace("_", " ")}
                  </span>
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  Registered on: {formatDate(selectedRegistration.createdAt)}
                </p>
              </div>

              {/* Additional Answers */}
              <div className="rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center gap-2">
                  <UserRound size={16} className="text-[#FF5A36]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">
                    Additional form responses
                  </p>
                </div>

                {selectedRegistration.answers.length === 0 ? (
                  <p className="mt-4 text-sm text-gray-500">
                    No additional responses.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-gray-100">
                    {selectedRegistration.answers.map((answer) => (
                      <div key={answer.id} className="py-3 first:pt-0 last:pb-0">
                        <p className="text-xs text-gray-400">
                          {answer.fieldLabel}
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold text-[#171717]">
                          {answer.value || "Not provided"}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedRegistration(null)}
                className="w-full rounded-xl bg-[#171717] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#FF5A36]"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
