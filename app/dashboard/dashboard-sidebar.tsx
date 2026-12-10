
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  LifeBuoy,
  ChevronRight,
  Loader2,
  Sparkles,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Events",
    href: "/dashboard/events",
    icon: CalendarDays,
  },
  {
    label: "Registrations",
    href: "/dashboard/registrations",
    icon: Users,
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: ChartNoAxesCombined,
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Unable to log out.");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  }

  function isActive(href: string) {
    return href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="z-40 flex w-full shrink-0 flex-col border-b border-black/5 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-[260px] lg:border-b-0 lg:border-r lg:border-black/5">

      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-4 lg:px-6 lg:pb-7 lg:pt-8">
        <Link
          href="/dashboard"
          className="group flex items-center gap-2"
        >
          <span className="text-[27px] font-black tracking-[-1.5px] text-[#171717]">
            eventflow<span className="text-[#FF5A36]">.</span>
          </span>

          <span className="rounded-md bg-[#DAF7EC] px-2 py-1 text-[9px] font-black uppercase tracking-wider text-[#18734F]">
            Pro
          </span>
        </Link>

        <div className="hidden rounded-xl bg-[#F7F6F0] p-2 lg:block">
          <Sparkles size={17} className="text-[#FF5A36]" />
        </div>
      </div>

      {/* Workspace label */}
      <div className="hidden px-6 pb-3 lg:block">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
          Workspace
        </p>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Dashboard navigation"
        className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:px-4 lg:pb-5"
      >
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group relative flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-200 ${
                active
                  ? "bg-[#DAF7EC] font-bold text-[#171717]"
                  : "font-medium text-gray-500 hover:bg-[#F7F6F0] hover:text-[#171717]"
              }`}
            >
              {active && (
                <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#FF5A36]" />
              )}

              <Icon
                size={19}
                strokeWidth={active ? 2.3 : 1.8}
                className={`shrink-0 transition-transform duration-200 ${
                  active
                    ? "text-[#18734F]"
                    : "text-gray-400 group-hover:scale-110 group-hover:text-[#171717]"
                }`}
              />

              <span className="whitespace-nowrap">{item.label}</span>

              {active && (
                <ChevronRight
                  size={15}
                  className="ml-auto hidden text-[#18734F] lg:block"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="hidden space-y-4 px-4 pb-5 lg:block">

        {/* Settings and support */}
        <div className="space-y-1 border-t border-black/5 pt-4">
          <Link
            href="/dashboard/settings"
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
              isActive("/dashboard/settings")
                ? "bg-[#DAF7EC] text-[#171717]"
                : "text-gray-500 hover:bg-[#F7F6F0] hover:text-[#171717]"
            }`}
          >
            <Settings size={19} />
            Settings
          </Link>

          <a
            href="mailto:support@eventflow.com"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-500 transition hover:bg-[#F7F6F0] hover:text-[#171717]"
          >
            <LifeBuoy size={19} />
            Help & Support
          </a>
        </div>

        {/* Account and logout */}
        <div className="rounded-2xl border border-black/5 bg-[#F7F6F0] p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DAF7EC] text-sm font-black text-[#18734F]">
              EF
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#171717]">
                EventFlow Workspace
              </p>
              <p className="mt-0.5 text-[10px] text-gray-500">
                Organization account
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-black/5 bg-white px-3 py-2.5 text-xs font-bold text-gray-600 transition hover:border-red-100 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <LogOut size={15} />
            )}

            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>

        <p className="text-center text-[10px] text-gray-400">
          Made for memorable events. © 2026
        </p>
      </div>
    </aside>
  );
}
 