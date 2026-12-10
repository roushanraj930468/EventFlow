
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
                    throw new Error(result.error || "Unable to load registrations.");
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
                if (active) {
                    setLoading(false);
                }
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

        const csvContent = [
            headers,
            ...rows,
        ]
            .map((row) => row.map((value) => escapeCSV(String(value))).join(","))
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
            return "bg-[#DAF7EC] text-emerald-800";
        }

        if (value === "PENDING_PAYMENT") {
            return "bg-amber-50 text-amber-700";
        }

        return "bg-gray-100 text-gray-600";
    }

    const statCards = [
        {
            label: "Total registrations",
            value: stats.total,
            icon: Users,
            background: "bg-[#DAF7EC]",
        },
        {
            label: "Confirmed",
            value: stats.confirmed,
            icon: CheckCircle2,
            background: "bg-[#E8FF78]",
        },
        {
            label: "Pending payment",
            value: stats.pending,
            icon: Clock3,
            background: "bg-orange-100",
        },
    ];

    return (
        <div className="space-y-6">
            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {statCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.label}
                            className="rounded-2xl border border-black/5 bg-white p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-500">
                                    {card.label}
                                </p>

                                <div className={`rounded-xl p-3 ${card.background}`}>
                                    <Icon size={19} />
                                </div>
                            </div>

                            <p className="mt-4 text-3xl font-black tracking-tight">
                                {card.value.toLocaleString("en-IN")}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Main table container */}
            <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
                <div className="flex flex-col justify-between gap-4 border-b border-black/5 p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="text-lg font-black">All participants</h2>
                        <p className="mt-1 text-xs text-gray-500">
                            {registrations.length} registrations found
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={exportCSV}
                        disabled={registrations.length === 0}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Download size={16} />
                        Export CSV
                    </button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 gap-3 border-b border-black/5 p-5 md:grid-cols-[minmax(220px,1fr)_220px_190px]">
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name or email..."
                            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#FF5A36]"
                        />
                    </div>

                    <select
                        value={eventId}
                        onChange={(e) => setEventId(e.target.value)}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF5A36]"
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
                        className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF5A36]"
                    >
                        <option value="ALL">All statuses</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="PENDING_PAYMENT">Pending payment</option>
                    </select>
                </div>

                {/* Error */}
                {error && (
                    <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-500">
                        <Loader2 size={20} className="animate-spin" />
                        Loading registrations...
                    </div>
                ) : registrations.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                        <div className="rounded-2xl bg-[#DAF7EC] p-4">
                            <FileSpreadsheet size={28} />
                        </div>

                        <h3 className="mt-5 text-lg font-bold">
                            No registrations found
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-gray-500">
                            Participants who register for your published events will appear here.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-212.5 text-left">
                                <thead className="bg-[#F7F6F0]">
                                    <tr className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                        <th className="px-5 py-4">Participant</th>
                                        <th className="px-5 py-4">Event</th>
                                        <th className="px-5 py-4">Ticket</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Registered on</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-black/5">
                                    {registrations.map((registration) => (
                                        <tr
                                            key={registration.id}
                                            onClick={() => setSelectedRegistration(registration)}
                                            className="cursor-pointer transition hover:bg-[#DAF7EC]/40"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-bold">
                                                    {registration.fullName}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {registration.email}
                                                </p>
                                                {registration.phone && (
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        {registration.phone}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="max-w-48 truncate text-sm font-medium">
                                                    {registration.event.title}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium">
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

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(registration.status)}`}
                                                >
                                                    {registration.status.replace("_", " ")}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-xs text-gray-500">
                                                {formatDate(registration.createdAt)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="space-y-3 p-4 md:hidden">
                            {registrations.map((registration) => (
                                <div
                                    key={registration.id}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setSelectedRegistration(registration)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            setSelectedRegistration(registration);
                                        }
                                    }}
                                    className="cursor-pointer rounded-xl border border-black/5 p-4 transition hover:bg-[#DAF7EC]/40 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold">
                                                {registration.fullName}
                                            </p>
                                            <p className="mt-1 break-all text-xs text-gray-500">
                                                {registration.email}
                                            </p>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(registration.status)}`}
                                        >
                                            {registration.status.replace("_", " ")}
                                        </span>
                                    </div>

                                    <div className="mt-4 space-y-2 border-t border-black/5 pt-3 text-xs">
                                        <p className="flex justify-between gap-3">
                                            <span className="text-gray-400">Event</span>
                                            <span className="text-right font-semibold">
                                                {registration.event.title}
                                            </span>
                                        </p>

                                        <p className="flex justify-between gap-3">
                                            <span className="text-gray-400">Ticket</span>
                                            <span className="font-semibold">
                                                {registration.ticketCategory?.name || "No ticket"}
                                            </span>
                                        </p>

                                        <p className="flex justify-between gap-3">
                                            <span className="text-gray-400">Date</span>
                                            <span>{formatDate(registration.createdAt)}</span>
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {selectedRegistration && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
                        onClick={() => setSelectedRegistration(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="participant-modal-title"
                            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-[#FF5A36]">
                                        Participant details
                                    </p>
                                    <h2
                                        id="participant-modal-title"
                                        className="mt-2 text-2xl font-black"
                                    >
                                        {selectedRegistration.fullName}
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedRegistration(null)}
                                    aria-label="Close participant details"
                                    className="rounded-xl bg-gray-100 px-3 py-2 text-sm hover:bg-gray-200"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="mt-7 space-y-5">
                                <div className="rounded-2xl bg-[#F7F6F0] p-5">
                                    <p className="text-xs font-bold uppercase text-gray-400">
                                        Contact information
                                    </p>

                                    <p className="mt-3 text-sm font-semibold">
                                        {selectedRegistration.email}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-500">
                                        {selectedRegistration.phone || "Phone not provided"}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-black/5 p-5">
                                    <p className="text-xs font-bold uppercase text-gray-400">
                                        Event information
                                    </p>

                                    <p className="mt-3 font-bold">
                                        {selectedRegistration.event.title}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Ticket: {selectedRegistration.ticketCategory?.name || "No ticket"}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Status: {selectedRegistration.status.replace("_", " ")}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Registered: {formatDate(selectedRegistration.createdAt)}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-black/5 p-5">
                                    <p className="text-xs font-bold uppercase text-gray-400">
                                        Additional form responses
                                    </p>

                                    {selectedRegistration.answers.length === 0 ? (
                                        <p className="mt-3 text-sm text-gray-500">
                                            No additional responses.
                                        </p>
                                    ) : (
                                        <div className="mt-4 space-y-4">
                                            {selectedRegistration.answers.map((answer) => (
                                                <div key={answer.id}>
                                                    <p className="text-xs text-gray-400">
                                                        {answer.fieldLabel}
                                                    </p>
                                                    <p className="mt-1 wrap-break-word text-sm font-semibold">
                                                        {answer.value || "Not provided"}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedRegistration(null)}
                                className="mt-7 w-full rounded-xl bg-[#171717] px-5 py-3 font-semibold text-white hover:bg-black/80"
                            >
                                Close details
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>


    );
}
