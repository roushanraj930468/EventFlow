
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowUpRight,
    CalendarDays,
    Check,
    ChevronRight,
    ClipboardList,
    Edit3,
    Globe2,
    Loader2,
    MapPin,
    Plus,
    QrCode,
    Search,
    Sparkles,
    Ticket,
    Trash2,
    Users,
    X,
} from "lucide-react";
import { CreateEventInput, createEventSchema } from "@/lib/validations/events";
import PublishEventButton from "@/app/events/publish-event-button";


type EventItem = {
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
    status: string;
    isPublished: boolean;
    createdAt: string;
    _count: {
        registrations: number;
    };
};

type EventStats = {
    total: number;
    published: number;
    draft: number;
    registrations: number;
};

type EventsResponse = {
    events: EventItem[];
    stats: EventStats;
};

const inputClass =
    "w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#FF5A36] focus:ring-2 focus:ring-[#FF5A36]/10";

const labelClass =
    "mb-1.5 block text-xs font-bold text-[#333333]";

const emptyStats: EventStats = {
    total: 0,
    published: 0,
    draft: 0,
    registrations: 0,
};

function formatDate(value: string) {
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}

export default function EventsList() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [stats, setStats] = useState<EventStats>(emptyStats);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

    const fetchEvents = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                search,
                status,
            });

            const response = await fetch(`/api/events?${params.toString()}`, {
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to fetch events.");
            }

            const data = result as EventsResponse;

            setEvents(data.events);
            setStats(data.stats);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [search, status]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            void fetchEvents();
        }, 300);

        return () => clearTimeout(timeout);
    }, [fetchEvents]);

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this event? Its related registrations will also be deleted."
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setActionError("");

            const response = await fetch(`/api/events/${id}`, {
                method: "DELETE",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to delete event.");
            }

            await fetchEvents();
        } catch (err) {
            setActionError(
                err instanceof Error ? err.message : "Unable to delete event."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const handleUpdate = async (data: CreateEventInput) => {
        if (!editingEvent) return;

        try {
            setSaving(true);
            setActionError("");

            const response = await fetch(`/api/events/${editingEvent.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to update event.");
            }

            setEditingEvent(null);
            await fetchEvents();
        } catch (err) {
            setActionError(
                err instanceof Error ? err.message : "Unable to update event."
            );
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { label: "All events", value: "ALL", count: stats.total },
        { label: "Published", value: "PUBLISHED", count: stats.published },
        { label: "Drafts", value: "DRAFT", count: stats.draft },
    ];

    return (
        <main className="min-h-dvh bg-[#F7F6F0] text-[#171717]">
            {/* Header */}
            <header className="sticky top-0 z-30 border-b border-black/10 bg-white/90 backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-350 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="text-2xl font-black tracking-tight">
                        eventflow<span className="text-[#FF5A36]">.</span>
                    </Link>

                    <Link
                        href="/dashboard"
                        className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold hover:bg-gray-50 sm:text-sm"
                    >
                        Dashboard
                    </Link>
                </div>
            </header>

            <div className="mx-auto max-w-350 space-y-5 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Link href="/dashboard" className="hover:text-[#FF5A36]">
                        Dashboard
                    </Link>
                    <ChevronRight size={14} />
                    <span className="font-semibold text-[#171717]">My Events</span>
                </div>

                {/* Page Heading */}
                <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">
                            Your event workspace
                        </p>

                        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                            My Events<span className="text-[#FF5A36]">.</span>
                        </h1>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Create, manage and track all your events.
                        </p>
                    </div>

                    <Link
                        href="/dashboard/events/new"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e94a28]"
                    >
                        <Plus size={17} />
                        Create event
                    </Link>
                </section>

                {/* Statistics */}
                <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        {
                            label: "Total events",
                            value: stats.total,
                            icon: CalendarDays,
                            color: "bg-[#DAF7EC]",
                        },
                        {
                            label: "Published",
                            value: stats.published,
                            icon: Check,
                            color: "bg-[#E8FF78]",
                        },
                        {
                            label: "Drafts",
                            value: stats.draft,
                            icon: Edit3,
                            color: "bg-[#FFE2D9]",
                        },
                        {
                            label: "Registrations",
                            value: stats.registrations,
                            icon: Users,
                            color: "bg-[#E9E5FF]",
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="rounded-2xl border border-black/5 bg-white p-3.5 sm:p-4"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-gray-500">
                                        {item.label}
                                    </span>
                                    <div className={`rounded-lg p-2 ${item.color}`}>
                                        <Icon size={16} />
                                    </div>
                                </div>

                                <p className="mt-2 text-2xl font-black">
                                    {item.value.toLocaleString("en-IN")}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Events Container */}
                <section className="overflow-hidden rounded-2xl border border-black/5 bg-white">
                    {/* Search */}
                    <div className="flex flex-col gap-4 border-b border-black/5 p-4 sm:p-5">
                        <div>
                            <h2 className="text-base font-bold">All events</h2>
                            <p className="mt-1 text-xs text-gray-500">
                                Manage your event details and registrations.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-sm">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search events..."
                                    className={`${inputClass} pl-10`}
                                />
                            </div>

                            <div className="flex gap-2 overflow-x-auto">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.value}
                                        type="button"
                                        onClick={() => setStatus(tab.value)}
                                        className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${status === tab.value
                                            ? "bg-[#DAF7EC] text-[#171717]"
                                            : "bg-[#F7F6F0] text-gray-500 hover:bg-gray-100"
                                            }`}
                                    >
                                        {tab.label} ({tab.count})
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Feedback */}
                    {actionError && (
                        <div
                            role="alert"
                            className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                        >
                            {actionError}
                        </div>
                    )}

                    {/* Loading */}
                    {loading ? (
                        <div className="flex min-h-52 items-center justify-center gap-3 text-sm text-gray-500">
                            <Loader2 size={20} className="animate-spin" />
                            Loading your events...
                        </div>
                    ) : error ? (
                        <div className="px-5 py-12 text-center">
                            <p className="text-sm font-semibold text-red-600">{error}</p>
                            <button
                                onClick={() => void fetchEvents()}
                                className="mt-3 rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-white"
                            >
                                Try again
                            </button>
                        </div>
                    ) : events.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#DAF7EC]">
                                <CalendarDays size={22} />
                            </div>

                            <h3 className="font-bold">
                                {search || status !== "ALL"
                                    ? "No matching events"
                                    : "No events created yet"}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                {search || status !== "ALL"
                                    ? "Try changing your search or filter."
                                    : "Create your first event to get started."}
                            </p>

                            {!search && status === "ALL" && (
                                <Link
                                    href="/dashboard/events/new"
                                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#FF5A36] px-4 py-2.5 text-xs font-bold text-white"
                                >
                                    <Plus size={15} />
                                    Create event
                                </Link>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full text-left">
                                    <thead className="bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-gray-500">
                                        <tr>
                                            <th className="px-5 py-3 font-bold">Event</th>
                                            <th className="px-4 py-3 font-bold">Date</th>
                                            <th className="px-4 py-3 font-bold">Location</th>
                                            <th className="px-4 py-3 font-bold">Registrations</th>
                                            <th className="px-4 py-3 font-bold">Status</th>
                                            <th className="px-4 py-3 text-right font-bold">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {events.map((event) => (
                                            <tr
                                                key={event.id}
                                                className="border-t border-black/5 transition hover:bg-[#FAFAF7]"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DAF7EC]">
                                                            <CalendarDays size={18} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="max-w-52 truncate text-sm font-bold">
                                                                {event.title}
                                                            </p>
                                                            <p className="mt-1 text-xs text-gray-500">
                                                                {event.category || "General"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4 text-xs text-gray-600">
                                                    {formatDate(event.eventDate)}
                                                </td>

                                                <td className="px-4 py-4 text-xs text-gray-600">
                                                    <span className="inline-flex max-w-40 items-center gap-1.5">
                                                        {event.isOnline ? (
                                                            <Globe2 size={14} />
                                                        ) : (
                                                            <MapPin size={14} />
                                                        )}
                                                        <span className="truncate">
                                                            {event.isOnline
                                                                ? "Online"
                                                                : event.location || event.venue || "Not added"}
                                                        </span>
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 text-xs font-semibold">
                                                    {event._count.registrations}
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${event.isPublished
                                                            ? "bg-[#DAF7EC] text-[#18734F]"
                                                            : "bg-[#FFF2D5] text-[#946200]"
                                                            }`}
                                                    >
                                                        {event.isPublished ? "Published" : "Draft"}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <div className="flex items-center justify-end gap-1">

                                                        {/* Edit Event */}
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingEvent(event)}
                                                            aria-label={`Edit ${event.title}`}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-[#DAF7EC] hover:text-black"
                                                        >
                                                            <Edit3 size={16} />
                                                        </button>

                                                        {/* Customize Landing Page */}
                                                        <Link
                                                            href={`/dashboard/events/${event.id}/builder`}
                                                            aria-label={`Customize ${event.title} landing page`}
                                                            title="Customize landing page"
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-[#E8FF78] hover:text-black"
                                                        >
                                                            <Sparkles size={16} />
                                                        </Link>
                                                        {/* Registration Form Builder */}
                                                        <Link
                                                            href={`/dashboard/events/${event.id}/form-builder`}
                                                            title="Registration form builder"
                                                            aria-label={`Customize registration form for ${event.title}`}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-[#DAF7EC] hover:text-black"
                                                        >
                                                            <ClipboardList size={16} />
                                                        </Link>
                                                        {/* Ticket Management */}
                                                        <Link
                                                            href={`/dashboard/events/${event.id}/tickets`}
                                                            title="Manage tickets"
                                                            aria-label={`Manage tickets for ${event.title}`}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-[#E8FF78] hover:text-black"
                                                        >
                                                            <Ticket size={16} />
                                                        </Link>

                                                        {/* Payment Settings */}
                                                        <Link
                                                            href={`/dashboard/events/${event.id}/payment-settings`}
                                                            title="Payment Settings"
                                                            aria-label={`Payment settings for ${event.title}`}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-[#DAF7EC] hover:text-black"
                                                        >
                                                            <QrCode size={16} />
                                                        </Link>


                                                        {/* Delete Event */}
                                                        <button
                                                            type="button"
                                                            onClick={() => void handleDelete(event.id)}
                                                            disabled={deletingId === event.id}
                                                            aria-label={`Delete ${event.title}`}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                                        >
                                                            {deletingId === event.id ? (
                                                                <Loader2 size={16} className="animate-spin" />
                                                            ) : (
                                                                <Trash2 size={16} />
                                                            )}
                                                        </button>
                                                        <PublishEventButton
                                                            eventId={event.id}
                                                            initialPublished={event.isPublished}
                                                            slug={event.slug}
                                                        />

                                                        {/* View Event */}
                                                        <Link
                                                            href={`/dashboard/events/${event.id}/builder`}
                                                            aria-label={`View ${event.title}`}
                                                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-black"
                                                        >
                                                            <ArrowUpRight size={16} />
                                                        </Link>

                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="divide-y divide-black/5 md:hidden">
                                {events.map((event) => (
                                    <article key={event.id} className="space-y-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DAF7EC]">
                                                    <CalendarDays size={18} />
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="truncate text-sm font-bold">
                                                        {event.title}
                                                    </h3>
                                                    <p className="mt-0.5 text-xs text-gray-500">
                                                        {event.category || "General"}
                                                    </p>
                                                </div>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${event.isPublished
                                                    ? "bg-[#DAF7EC] text-[#18734F]"
                                                    : "bg-[#FFF2D5] text-[#946200]"
                                                    }`}
                                            >
                                                {event.isPublished ? "Published" : "Draft"}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays size={14} />
                                                {formatDate(event.eventDate)}
                                            </span>

                                            <span className="inline-flex items-center gap-1.5">
                                                {event.isOnline ? (
                                                    <Globe2 size={14} />
                                                ) : (
                                                    <MapPin size={14} />
                                                )}
                                                {event.isOnline
                                                    ? "Online"
                                                    : event.location || event.venue || "Not added"}
                                            </span>

                                            <span className="inline-flex items-center gap-1.5">
                                                <Users size={14} />
                                                {event._count.registrations} registrations
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-black/5 pt-2">
                                            <Link
                                                href={`/dashboard/events/${event.id}`}
                                                className="text-xs font-bold text-[#FF5A36]"
                                            >
                                                View event
                                                <ArrowUpRight size={13} className="ml-1 inline" />
                                            </Link>

                                            <div className="flex gap-2">
                                                <Link
                                                    href={`/dashboard/events/${event.id}/payment-settings`}
                                                    title="Payment Settings"
                                                    aria-label={`Payment settings for ${event.title}`}
                                                    className="rounded-lg p-2 text-gray-500 hover:bg-[#DAF7EC] hover:text-black"
                                                >
                                                    <QrCode size={16} />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingEvent(event)}
                                                    className="rounded-lg p-2 text-gray-500 hover:bg-[#DAF7EC]"
                                                    aria-label={`Edit ${event.title}`}
                                                >
                                                    <Edit3 size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => void handleDelete(event.id)}
                                                    disabled={deletingId === event.id}
                                                    className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                                    aria-label={`Delete ${event.title}`}
                                                >
                                                    {deletingId === event.id ? (
                                                        <Loader2 size={16} className="animate-spin" />
                                                    ) : (
                                                        <Trash2 size={16} />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </>
                    )}

                    {!loading && !error && events.length > 0 && (
                        <div className="border-t border-black/5 px-4 py-3 text-xs text-gray-500 sm:px-5">
                            Showing {events.length} event{events.length === 1 ? "" : "s"}
                        </div>
                    )}
                </section>
            </div>

            {/* Edit Modal */}
            {editingEvent && (
                <EditEventModal
                    event={editingEvent}
                    saving={saving}
                    onClose={() => {
                        if (!saving) setEditingEvent(null);
                    }}
                    onSave={handleUpdate}
                />
            )}
        </main>
    );
}

function EditEventModal({
    event,
    saving,
    onClose,
    onSave,
}: {
    event: EventItem;
    saving: boolean;
    onClose: () => void;
    onSave: (data: CreateEventInput) => Promise<void>;
}) {
    const [form, setForm] = useState<CreateEventInput>({
        title: event.title,
        description: event.description || "",
        category: event.category || "",
        eventDate: event.eventDate.slice(0, 10),
        startTime: event.startTime || "",
        endTime: event.endTime || "",
        venue: event.venue || "",
        location: event.location || "",
        isOnline: event.isOnline,
    });

    const [validationError, setValidationError] = useState("");

    const updateField = <K extends keyof CreateEventInput>(
        key: K,
        value: CreateEventInput[K]
    ) => {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const submit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const validation = createEventSchema.safeParse(form);

        if (!validation.success) {
            setValidationError(
                validation.error.issues[0]?.message || "Please check the form."
            );
            return;
        }

        setValidationError("");
        await onSave(validation.data);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-sm sm:items-center sm:p-5"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !saving) onClose();
            }}
        >
            <form
                onSubmit={submit}
                className="my-auto w-full max-w-2xl rounded-2xl bg-[#F7F6F0] shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-black/10 bg-white px-5 py-4">
                    <div>
                        <h2 className="text-lg font-black">Edit event</h2>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Update your event information.
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={saving}
                        onClick={onClose}
                        className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                        aria-label="Close edit form"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="space-y-4 p-5">
                    <div>
                        <label className={labelClass}>Event name *</label>
                        <input
                            required
                            minLength={3}
                            maxLength={100}
                            value={form.title}
                            onChange={(e) => updateField("title", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Description</label>
                        <textarea
                            rows={3}
                            maxLength={2000}
                            value={form.description}
                            onChange={(e) => updateField("description", e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Category</label>
                        <select
                            value={form.category}
                            onChange={(e) => updateField("category", e.target.value)}
                            className={inputClass}
                        >
                            <option value="">Select category</option>
                            {[
                                "Technology",
                                "Business",
                                "Education",
                                "Workshop",
                                "Conference",
                                "Networking",
                                "Entertainment",
                                "Other",
                            ].map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                            <label className={labelClass}>Event date *</label>
                            <input
                                type="date"
                                required
                                value={form.eventDate}
                                onChange={(e) => updateField("eventDate", e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Start time</label>
                            <input
                                type="time"
                                value={form.startTime}
                                onChange={(e) => updateField("startTime", e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>End time</label>
                            <input
                                type="time"
                                value={form.endTime}
                                onChange={(e) => updateField("endTime", e.target.value)}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Event type</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => updateField("isOnline", false)}
                                className={`rounded-xl border p-3 text-sm font-semibold ${!form.isOnline
                                    ? "border-[#FF5A36] bg-[#FFF1EC]"
                                    : "border-black/10 bg-white"
                                    }`}
                            >
                                <MapPin size={16} className="mr-2 inline" />
                                Offline
                            </button>

                            <button
                                type="button"
                                onClick={() => updateField("isOnline", true)}
                                className={`rounded-xl border p-3 text-sm font-semibold ${form.isOnline
                                    ? "border-[#FF5A36] bg-[#FFF1EC]"
                                    : "border-black/10 bg-white"
                                    }`}
                            >
                                <Globe2 size={16} className="mr-2 inline" />
                                Online
                            </button>
                        </div>
                    </div>

                    {!form.isOnline && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>Venue name *</label>
                                <input
                                    required
                                    value={form.venue}
                                    onChange={(e) => updateField("venue", e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Location *</label>
                                <input
                                    required
                                    value={form.location}
                                    onChange={(e) => updateField("location", e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    )}

                    {validationError && (
                        <p role="alert" className="text-xs text-red-600">
                            {validationError}
                        </p>
                    )}
                </div>

                <div className="flex flex-col-reverse justify-end gap-2 border-t border-black/10 bg-white px-5 py-4 sm:flex-row">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={onClose}
                        className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#e94a28] disabled:opacity-60"
                    >
                        {saving ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Check size={16} />
                                Save changes
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
