
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  Plus,
  Settings,
  Ticket,
  Users,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import LogoutButton from "./logout-button";

export const instant = false;

export default async function DashboardPage() {
  
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  const [
    totalEvents,
    publishedEvents,
    totalRegistrations,
    recentEvents,
  ] = await Promise.all([
    prisma.event.count({
      where: { organizationId: organization.id },
    }),
    prisma.event.count({
      where: {
        organizationId: organization.id,
        isPublished: true,
      },
    }),
    prisma.registration.count({
      where: {
        event: { organizationId: organization.id },
      },
    }),
    prisma.event.findMany({
      where: { organizationId: organization.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        eventDate: true,
        status: true,
        isPublished: true,
        category: true,
        location: true,
      },
    }),
  ]);

  const stats = [
    {
      label: "Total events",
      value: totalEvents,
      description: "Events created",
      icon: CalendarDays,
      color: "bg-[#DAF7EC]",
    },
    {
      label: "Registrations",
      value: totalRegistrations,
      description: "Total participants",
      icon: Users,
      color: "bg-[#E8FF78]",
    },
    {
      label: "Published events",
      value: publishedEvents,
      description: "Live events",
      icon: Ticket,
      color: "bg-[#FFE2D9]",
    },
  ];

  const formattedDate = (date: Date) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);

  return (
    <div className="min-h-dvh bg-[#F7F6F0] text-[#171717] lg:flex">

      {/* Sidebar */}
      <aside className="hidden w-[220px] shrink-0 flex-col border-r border-black/10 bg-white px-5 py-5 lg:flex">
        <Link
          href="/"
          className="mb-8 text-[26px] font-black tracking-tight"
        >
          eventflow<span className="text-[#FF5A36]">.</span>
        </Link>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
          Workspace
        </p>

        <nav className="space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-xl bg-[#DAF7EC] px-3 py-2.5 text-sm font-semibold"
          >
            <LayoutDashboard size={18} />
            Dashboard
          </Link>

          <Link
            href="/dashboard/events"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
          >
            <CalendarDays size={18} />
            My Events
          </Link>

          <Link
            href="/dashboard/registrations"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
          >
            <Users size={18} />
            Registrations
          </Link>

          <Link
            href="/dashboard/analytics"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
          >
            <ChartNoAxesCombined size={18} />
            Analytics
          </Link>
        </nav>

        <div className="mt-auto space-y-1 pt-8">
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-600 transition hover:bg-gray-100"
          >
            <Settings size={18} />
            Settings
          </Link>

          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-600 transition hover:bg-gray-100"
          >
            <CircleHelp size={18} />
            Help & Support
          </Link>

          <div className="mt-3 border-t border-black/10 pt-3">
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Top Header */}
        <header className="flex min-h-[60px] items-center justify-between border-b border-black/10 bg-white/80 px-4 sm:px-6 lg:px-8">
          <div>
            <Link
              href="/"
              className="text-xl font-black tracking-tight lg:hidden"
            >
              eventflow<span className="text-[#FF5A36]">.</span>
            </Link>

            <p className="hidden text-sm text-gray-500 lg:block">
              Workspace /
              <span className="ml-1 font-semibold text-[#171717]">
                Dashboard
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-gray-600 sm:block">
              {organization.name}
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DAF7EC] text-sm font-bold">
              {organization.name.charAt(0).toUpperCase()}
            </div>

            <div className="lg:hidden">
              <LogoutButton />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="mx-auto w-full max-w-[1400px] space-y-4 px-4 py-4 sm:px-6 lg:space-y-5 lg:px-8 lg:py-5">

          {/* Welcome Banner */}
          <section className="relative overflow-hidden rounded-2xl bg-[#DAF7EC] p-4 sm:p-5 lg:p-6">
            <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-600">
                  Your event workspace
                </p>

                <h1 className="text-xl font-black tracking-tight sm:text-2xl lg:text-3xl">
                  Welcome back, {organization.name}!
                </h1>

                <p className="mt-1.5 max-w-lg text-xs text-gray-600 sm:text-sm">
                  Create memorable events and manage your participants, all in one place.
                </p>
              </div>

              <Link
                href="/dashboard/events/new"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#e94a28]"
              >
                <Plus size={17} />
                Create event
              </Link>
            </div>

            <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full border-[26px] border-white/30" />
          </section>

          {/* Statistics */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Overview</h2>
              <span className="text-xs text-gray-500">All time</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-black/5 bg-white p-3.5 sm:p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-500">
                        {stat.label}
                      </span>

                      <div className={`rounded-xl p-2 ${stat.color}`}>
                        <Icon size={18} />
                      </div>
                    </div>

                    <p className="mt-2 text-2xl font-black tracking-tight">
                      {stat.value.toLocaleString("en-IN")}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {stat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Events */}
          <section className="overflow-hidden rounded-2xl border border-black/5 bg-white">
            <div className="flex items-center justify-between border-b border-black/5 px-4 py-3 sm:px-5">
              <div>
                <h2 className="text-base font-bold">Recent events</h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Your latest event activity
                </p>
              </div>

              <Link
                href="/dashboard/events"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A36] hover:underline"
              >
                View all
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {recentEvents.length === 0 ? (
              <div className="px-5 py-6 text-center lg:py-5">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#DAF7EC]">
                  <CalendarDays size={19} />
                </div>

                <h3 className="text-sm font-bold">No events yet</h3>

                <p className="mt-1 text-xs text-gray-500">
                  Create your first event to get started.
                </p>

                <Link
                  href="/dashboard/events/new"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#FF5A36] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e94a28]"
                >
                  <Plus size={15} />
                  Create your first event
                </Link>
              </div>
            ) : (
              <div>
                {recentEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex flex-col gap-3 border-b border-black/5 px-4 py-3 last:border-0 transition hover:bg-[#FAFAF7] sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DAF7EC]">
                        <CalendarDays size={18} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold">
                          {event.title}
                        </h3>

                        <p className="mt-0.5 truncate text-xs text-gray-500">
                          {event.category || "General"} ·{" "}
                          {event.location || "Location not added"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-xs text-gray-500 sm:text-right">
                        <p className="font-semibold text-[#171717]">
                          {formattedDate(event.eventDate)}
                        </p>
                        <p className="mt-0.5">Event date</p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                          event.isPublished
                            ? "bg-[#DAF7EC] text-[#18734F]"
                            : "bg-[#FFF2D5] text-[#946200]"
                        }`}
                      >
                        {event.isPublished ? "Published" : "Draft"}
                      </span>

                      <Link
                        href={`/dashboard/events/${event.id}`}
                        aria-label={`View ${event.title}`}
                        className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-black"
                      >
                        <ChevronRight size={18} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Footer */}
          <footer className="pb-1 text-center text-[10px] text-gray-400">
            © {new Date().getFullYear()} EventFlow. Made for memorable events.
          </footer>
        </div>
      </main>
    </div>
  );
}
