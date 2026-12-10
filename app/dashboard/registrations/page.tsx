
import { redirect } from "next/navigation";
import {
  Users,
  CalendarDays,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { getCurrentOrganization } from "@/lib/get-current-organization";
import RegistrationsList from "./registrations-list";

export const instant = false;

export default async function RegistrationsPage() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#F7F6F0] px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A36]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                  Workspace / Registrations
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-[-0.05em] text-[#171717] sm:text-[38px]">
                Registrations<span className="text-[#FF5A36]">.</span>
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Your attendee directory, organized in one place.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-2xl border border-[#E8E5DC] bg-white px-4 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.02)] sm:self-auto">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DAF7EC] text-[#18734F]">
                <Users size={19} />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  Organization
                </p>
                <p className="mt-1 max-w-40 truncate text-sm font-bold text-[#171717]">
                  {organization.name}
                </p>
              </div>

              <ShieldCheck size={16} className="ml-1 text-[#18734F]" />
            </div>
          </div>
        </header>

        {/* Overview Strip */}
        <section className="mb-7 overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white">
          <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0E9] text-[#FF5A36]">
                <CalendarDays size={19} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#171717]">
                  Attendee overview
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Manage participant details and registration activity.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-[#BDEBD7] bg-[#DAF7EC]/60 px-3 py-2 sm:self-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
              <span className="text-[10px] font-bold text-[#18734F]">
               Live Registration data
              </span>
            </div>
          </div>

          <div className="h-[2px] w-full bg-gradient-to-r from-[#FF5A36] via-[#E8FF78] to-[#DAF7EC]" />
        </section>

        {/* Main Workspace */}
        <section className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-[0_5px_24px_rgba(23,23,23,0.035)]">

          {/* Workspace Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#EEEDE7] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#171717] text-[#E8FF78]">
                <Users size={18} />
              </div>

              <div>
                <h2 className="text-base font-black tracking-tight text-[#171717]">
                  All participants
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Search, filter and manage your attendees.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[10px] font-semibold text-gray-400">
              <Sparkles size={13} className="text-[#FF5A36]" />
              <span>Participant management</span>
              <ArrowUpRight size={13} />
            </div>
          </div>

          {/* Existing Registration Component */}
          <div className="p-4 sm:p-7">
            <RegistrationsList />
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-7 flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p className="text-[10px] font-bold tracking-[0.16em] text-gray-400">
            EVENTFLOW
          </p>

          <p className="text-[10px] text-gray-400">
            Built for better event experiences.
          </p>
        </footer>
      </div>
    </main>
  );
}
