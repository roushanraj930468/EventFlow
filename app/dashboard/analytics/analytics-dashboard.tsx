
"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Users,
  CheckCircle2,
  Clock3,
  Ticket,
  TrendingUp,
  Loader2,
  RefreshCw,
} from "lucide-react";

type AnalyticsData = {
  stats: {
    totalEvents: number;
    publishedEvents: number;
    totalRegistrations: number;
    confirmed: number;
    pending: number;
    other: number;
  };
  registrationTrend: {
    date: string;
    count: number;
  }[];
  eventPerformance: {
    id: string;
    title: string;
    registrations: number;
    isPublished: boolean;
  }[];
  ticketStats: {
    totalCapacity: number;
    soldTickets: number;
    availableTickets: number;
    ticketUtilization: number;
  };
  statusBreakdown: {
    label: string;
    value: number;
  }[];
};

type Period = "7d" | "30d" | "90d";

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [period, setPeriod] = useState<Period>("7d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchAnalytics() {
      try {
        const response = await fetch(
          `/api/analytics?period=${period}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load analytics.");
        }

        if (active) {
          setData(result);
          setError("");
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

    void fetchAnalytics();

    return () => {
      active = false;
    };
  }, [period]);

  const stats = [
    {
      label: "Total registrations",
      value: data?.stats.totalRegistrations ?? 0,
      description: "All participants",
      icon: Users,
      color: "bg-[#DAF7EC]",
    },
    {
      label: "Published events",
      value: data?.stats.publishedEvents ?? 0,
      description: "Live events",
      icon: CalendarDays,
      color: "bg-[#E8FF78]",
    },
    {
      label: "Confirmed",
      value: data?.stats.confirmed ?? 0,
      description: "Confirmed registrations",
      icon: CheckCircle2,
      color: "bg-[#DAF7EC]",
    },
    {
      label: "Pending payment",
      value: data?.stats.pending ?? 0,
      description: "Awaiting payment",
      icon: Clock3,
      color: "bg-[#FFE2D9]",
    },
  ];

  const maxTrend = Math.max(
    1,
    ...(data?.registrationTrend.map((item) => item.count) ?? [])
  );

  const maxEvent = Math.max(
    1,
    ...(data?.eventPerformance.map((item) => item.registrations) ?? [])
  );

  const totalStatus =
    data?.statusBreakdown.reduce(
      (sum, item) => sum + item.value,
      0
    ) ?? 0;

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
    }).format(new Date(`${value}T00:00:00`));

  return (
    <div className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5A36]">
            Performance insights
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">
            Analytics
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Understand your events and participant activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-black/5 bg-white p-1">
            {(["7d", "30d", "90d"] as Period[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPeriod(item)}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                  period === item
                    ? "bg-[#DAF7EC] text-[#171717]"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                {item === "7d"
                  ? "7 days"
                  : item === "30d"
                    ? "30 days"
                    : "90 days"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setPeriod((current) => current);
              // Reload the current period.
              window.location.reload();
            }}
            aria-label="Refresh analytics"
            className="rounded-xl border border-black/5 bg-white p-3 text-gray-500 transition hover:bg-gray-50"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="flex min-h-80 items-center justify-center gap-3 text-sm text-gray-500">
          <Loader2 size={20} className="animate-spin" />
          Loading analytics...
        </div>
      ) : data ? (
        <>
          {/* Summary cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-black/5 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">
                      {stat.label}
                    </p>
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={19} />
                    </div>
                  </div>

                  <p className="mt-5 text-3xl font-black tracking-tight">
                    {stat.value.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Registration trend */}
          <section className="rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black">
                  Registration trends
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  New registrations over the selected period
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-[#DAF7EC] px-3 py-2 text-xs font-bold text-[#18734F]">
                <TrendingUp size={14} />
                Daily activity
              </div>
            </div>

            {data.registrationTrend.length > 0 ? (
              <div className="mt-8 flex h-64 items-end gap-2 sm:gap-4">
                {data.registrationTrend.map((item) => {
                  const height =
                    item.count === 0
                      ? 3
                      : Math.max(8, (item.count / maxTrend) * 190);

                  return (
                    <div
                      key={item.date}
                      className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-3"
                    >
                      <span className="text-[10px] font-bold text-gray-500 opacity-0 transition group-hover:opacity-100">
                        {item.count}
                      </span>

                      <div className="flex h-48 w-full items-end justify-center">
                        <div
                          title={`${item.count} registrations`}
                          className="w-full max-w-12 rounded-t-xl bg-[#DAF7EC] transition-all duration-300 group-hover:bg-[#FF5A36]"
                          style={{ height: `${height}px` }}
                        />
                      </div>

                      <span className="whitespace-nowrap text-[9px] text-gray-400 sm:text-[11px]">
                        {formatDate(item.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-16 text-center text-sm text-gray-400">
                No registration activity found.
              </p>
            )}
          </section>

          {/* Event performance and ticket stats */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
              <h2 className="text-lg font-black">Top performing events</h2>
              <p className="mt-1 text-xs text-gray-500">
                Events ranked by total registrations
              </p>

              {data.eventPerformance.length === 0 ? (
                <p className="py-12 text-center text-sm text-gray-400">
                  No events created yet.
                </p>
              ) : (
                <div className="mt-7 space-y-6">
                  {data.eventPerformance.map((event) => (
                    <div key={event.id}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">
                            {event.title}
                          </p>
                          <p className="mt-1 text-[10px] text-gray-400">
                            {event.isPublished ? "Published" : "Draft"}
                          </p>
                        </div>

                        <span className="shrink-0 text-sm font-black">
                          {event.registrations}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-[#FF5A36] transition-all duration-500"
                          style={{
                            width: `${
                              (event.registrations / maxEvent) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#E8FF78] p-3">
                  <Ticket size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black">Ticket overview</h2>
                  <p className="text-xs text-gray-500">
                    Capacity and ticket availability
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-4xl font-black">
                      {data.ticketStats.ticketUtilization}%
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Capacity utilized
                    </p>
                  </div>

                  <p className="text-xs font-semibold text-gray-500">
                    {data.ticketStats.soldTickets} /{" "}
                    {data.ticketStats.totalCapacity} sold
                  </p>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#FF5A36] transition-all duration-500"
                    style={{
                      width: `${data.ticketStats.ticketUtilization}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F7F6F0] p-4">
                  <p className="text-xs text-gray-500">Sold tickets</p>
                  <p className="mt-2 text-2xl font-black">
                    {data.ticketStats.soldTickets}
                  </p>
                </div>

                <div className="rounded-xl bg-[#DAF7EC] p-4">
                  <p className="text-xs text-gray-500">Available tickets</p>
                  <p className="mt-2 text-2xl font-black">
                    {data.ticketStats.availableTickets}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Registration status */}
          <section className="rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-black">Registration status</h2>
            <p className="mt-1 text-xs text-gray-500">
              Breakdown of participant registrations
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {data.statusBreakdown.map((item, index) => {
                const colors = [
                  "bg-[#DAF7EC]",
                  "bg-[#FFE2D9]",
                  "bg-gray-100",
                ];

                const percentage =
                  totalStatus > 0
                    ? Math.round((item.value / totalStatus) * 100)
                    : 0;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl bg-[#F7F6F0] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-gray-500">
                        {item.label}
                      </p>
                      <div
                        className={`h-2.5 w-2.5 rounded-full ${colors[index]}`}
                      />
                    </div>

                    <p className="mt-3 text-2xl font-black">
                      {item.value}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {percentage}% of registrations
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
