
import { notFound } from "next/navigation";
import {
    CalendarDays,
    Clock3,
    MapPin,
    Ticket,
    ArrowUpRight,
    CheckCircle2,
    Globe2,
    Sparkles,
} from "lucide-react";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import Image from "next/image";

type Props = {
    params: Promise<{ slug: string }>;
};
export const instant = false;

export default async function PublicEventPage({ params }: Props) {
    const { slug } = await params;

    const event = await prisma.event.findFirst({
        where: {
            slug,
            isPublished: true,
        },
        include: {
            page: true,
            ticketCategories: {
                orderBy: { createdAt: "asc" },
            },
            organization: {
                select: { name: true },
            },
        },
    });

    if (!event) notFound();

    const headline = event.page?.headline || event.title;
    const subheadline = event.page?.subheadline || event.description;
    const primaryColor = event.page?.primaryColor || "#FF5A36";

    const formattedDate = new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(event.eventDate);

    const totalAvailable = event.ticketCategories.reduce(
        (total, ticket) =>
            total + Math.max(0, ticket.capacity - ticket.soldCount),
        0
    );

    const allSoldOut =
        event.ticketCategories.length > 0 && totalAvailable === 0;

    return (
        <main className="min-h-screen overflow-x-clip bg-[#F7F6F0] text-[#171717]">
            {/* Navigation */}
            <header className="sticky top-0 z-40 border-b border-black/5 bg-[#F7F6F0]/90 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
                    <Link href={`/events/${event.slug}`} className="text-2xl font-black tracking-tighter">
                        eventflow<span style={{ color: primaryColor }}>.</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <span className="hidden text-xs text-gray-500 sm:block">
                            Organized by
                        </span>
                        <span className="max-w-[150px] truncate text-sm font-bold">
                            {event.organization.name}
                        </span>
                        <Link
                            href={`/events/${event.slug}/register`}
                            className="hidden rounded-full px-5 py-2.5 text-xs font-bold text-white transition hover:opacity-90 sm:inline-flex"
                            style={{ backgroundColor: primaryColor }}
                        >
                            Register <ArrowUpRight size={14} className="ml-1" />
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden px-5 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16">
                <div
                    className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
                    style={{ backgroundColor: primaryColor }}
                />

                <div className="relative mx-auto max-w-7xl">
                    <div className="mb-8 flex flex-wrap items-center gap-2">
                        <span
                            className="rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-[0.16em]"
                            style={{
                                backgroundColor: `${primaryColor}18`,
                                color: primaryColor,
                            }}
                        >
                            {event.category || "Featured event"}
                        </span>

                        <span className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-600">
                            <Sparkles size={12} />
                            You are invited
                        </span>
                    </div>

                    <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
                        <div>
                            <h1 className="max-w-3xl text-5xl font-black leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
                                {headline}
                                <span style={{ color: primaryColor }}>.</span>
                            </h1>

                            {subheadline && (
                                <p className="mt-7 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
                                    {subheadline}
                                </p>
                            )}

                            <div className="mt-9 flex flex-wrap gap-3">
                                <Link
                                    href={`/events/${event.slug}/register`}
                                    className="inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    {allSoldOut ? "View event details" : "Get your ticket"}
                                    <ArrowUpRight size={17} />
                                </Link>

                                <a
                                    href="#about"
                                    className="inline-flex items-center rounded-full border border-black/10 bg-white px-7 py-4 text-sm font-bold transition hover:bg-gray-50"
                                >
                                    Explore event
                                </a>
                            </div>

                            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4 border-t border-black/10 pt-7">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-white p-3">
                                        <CalendarDays size={19} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                            Date
                                        </p>
                                        <p className="mt-1 text-sm font-bold">{formattedDate}</p>
                                    </div>
                                </div>

                                {event.startTime && (
                                    <div className="flex items-center gap-3">
                                        <div className="rounded-xl bg-white p-3">
                                            <Clock3 size={19} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                                Time
                                            </p>
                                            <p className="mt-1 text-sm font-bold">
                                                {event.startTime}
                                                {event.endTime ? ` – ${event.endTime}` : ""}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-white p-3">
                                        {event.isOnline ? (
                                            <Globe2 size={19} />
                                        ) : (
                                            <MapPin size={19} />
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                            Location
                                        </p>
                                        <p className="mt-1 max-w-[180px] truncate text-sm font-bold">
                                            {event.isOnline
                                                ? "Online event"
                                                : event.location || event.venue || "To be announced"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Hero image */}

                        {/* Hero image with 3D tilt */}
                        <div
                            className="group relative"
                            style={{ perspective: "1200px" }}
                        >
                            <div className="absolute -bottom-4 -left-4 h-full w-full rounded-[2rem] border border-black/10 transition-transform duration-700 group-hover:translate-x-1 group-hover:translate-y-1" />

                            <div
                                className="relative aspect-[4/4.2] overflow-hidden rounded-[2rem] bg-[#DAF7EC] shadow-xl transition-all duration-700 ease-out will-change-transform group-hover:[transform:rotateX(4deg)_rotateY(-6deg)_rotateZ(-1deg)_scale(1.02)]"
                                style={{ transformStyle: "preserve-3d" }}
                            >
                                {event.page?.bannerImage ? (
                                    <div className="relative h-full w-full">
                                        <Image
                                            src={event.page.bannerImage}
                                            alt={event.title}
                                            fill
                                            unoptimized
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            className="object-cover"
                                        />
                                    </div>
                                ) : (
                                    <div
                                        className="flex h-full flex-col justify-between p-8 sm:p-10"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        <span className="text-xs font-black uppercase tracking-[0.2em] text-white/70">
                                            EventFlow presents
                                        </span>

                                        <div>
                                            <p className="text-5xl font-black leading-tight tracking-tighter text-white sm:text-6xl">
                                                {event.title.slice(0, 45)}
                                            </p>

                                            <p className="mt-5 text-sm font-medium text-white/75">
                                                {formattedDate}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Floating ticket counter */}
                            <div className="absolute -bottom-7 right-5 rounded-2xl bg-white p-4 shadow-xl transition-all duration-500 group-hover:-translate-y-2 group-hover:translate-x-1 sm:right-8">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                    Tickets available
                                </p>

                                <p className="mt-1 text-2xl font-black">
                                    {event.ticketCategories.length === 0
                                        ? "Explore"
                                        : totalAvailable.toLocaleString("en-IN")}
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Main content */}
            <section
                id="about"
                className="border-t border-black/5 bg-white px-5 py-16 sm:px-8 sm:py-20"
            >
                <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-20">
                    {/* About */}
                    <div>
                        <p
                            className="text-[11px] font-black uppercase tracking-[0.2em]"
                            style={{ color: primaryColor }}
                        >
                            Discover the experience
                        </p>

                        <h2 className="mt-4 max-w-xl text-3xl font-black tracking-tight sm:text-4xl">
                            More than just an event.
                            <span className="text-gray-400"> Its an experience.</span>
                        </h2>

                        <div className="mt-8 max-w-2xl whitespace-pre-wrap text-base leading-8 text-gray-600">
                            {event.page?.aboutText ||
                                event.description ||
                                "More information about this event will be available soon."}
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl bg-[#F7F6F0] p-6">
                                <CalendarDays size={22} />
                                <h3 className="mt-5 font-bold">Save the date</h3>
                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    {formattedDate}
                                    {event.startTime ? ` at ${event.startTime}` : ""}
                                </p>
                            </div>

                            <div className="rounded-2xl bg-[#F7F6F0] p-6">
                                {event.isOnline ? <Globe2 size={22} /> : <MapPin size={22} />}
                                <h3 className="mt-5 font-bold">
                                    {event.isOnline ? "Join online" : "Event venue"}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    {event.isOnline
                                        ? "Online event"
                                        : [event.venue, event.location].filter(Boolean).join(", ") ||
                                        "Location to be announced"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Ticket booking card */}
                    <aside className="lg:sticky lg:top-28">
                        <div className="overflow-hidden rounded-[1.75rem] border border-black/5 bg-[#F7F6F0] shadow-sm">
                            <div className="p-6 sm:p-7">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="rounded-xl p-3"
                                            style={{
                                                backgroundColor: `${primaryColor}18`,
                                                color: primaryColor,
                                            }}
                                        >
                                            <Ticket size={21} />
                                        </div>
                                        <div>
                                            <h2 className="font-black">Get your tickets</h2>
                                            <p className="text-xs text-gray-500">
                                                Choose your experience
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-gray-500">
                                        {event.ticketCategories.length} options
                                    </span>
                                </div>

                                <div className="mt-7 space-y-3">
                                    {event.ticketCategories.length === 0 ? (
                                        <div className="rounded-xl bg-white p-5 text-sm text-gray-500">
                                            Ticket details will be announced soon.
                                        </div>
                                    ) : (
                                        event.ticketCategories.map((ticket) => {
                                            const available = Math.max(
                                                0,
                                                ticket.capacity - ticket.soldCount
                                            );
                                            const soldOut = available === 0;

                                            return (
                                                <div
                                                    key={ticket.id}
                                                    className="rounded-2xl border border-black/5 bg-white p-4 transition hover:border-black/20"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <h3 className="font-bold">{ticket.name}</h3>
                                                            {ticket.description && (
                                                                <p className="mt-1 text-xs leading-5 text-gray-500">
                                                                    {ticket.description}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <p className="shrink-0 text-base font-black">
                                                            {Number(ticket.price) === 0
                                                                ? "Free"
                                                                : `₹${Number(ticket.price).toLocaleString("en-IN")}`}
                                                        </p>
                                                    </div>

                                                    <div className="mt-4 flex items-center justify-between">
                                                        <span
                                                            className={`flex items-center gap-1.5 text-[11px] font-semibold ${soldOut ? "text-red-500" : "text-emerald-700"
                                                                }`}
                                                        >
                                                            {soldOut ? (
                                                                "Sold out"
                                                            ) : (
                                                                <>
                                                                    <CheckCircle2 size={13} />
                                                                    {available} spots left
                                                                </>
                                                            )}
                                                        </span>

                                                        <span className="text-[10px] font-medium text-gray-400">
                                                            {soldOut ? "Unavailable" : "Available"}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <Link
                                    href={`/events/${event.slug}/register`}
                                    aria-disabled={allSoldOut}
                                    className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 ${allSoldOut
                                        ? "pointer-events-none opacity-50"
                                        : "hover:opacity-90"
                                        }`}
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    {allSoldOut ? "All tickets sold out" : "Register now"}
                                    <ArrowUpRight size={17} />
                                </Link>

                                <p className="mt-4 text-center text-[10px] text-gray-400">
                                    Organized by {event.organization.name}
                                </p>
                            </div>
                        </div>
                    </aside>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-[#171717] px-5 py-8 text-white sm:px-8">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
                    <Link href="/" className="text-xl font-black tracking-tighter">
                        eventflow<span style={{ color: primaryColor }}>.</span>
                    </Link>

                    <p className="text-xs text-white/40">
                        © {new Date().getFullYear()} EventFlow. All rights reserved.
                    </p>

                    <p className="text-xs text-white/60">
                        Organized by {event.organization.name}
                    </p>
                </div>
            </footer>
        </main>
    );
}
