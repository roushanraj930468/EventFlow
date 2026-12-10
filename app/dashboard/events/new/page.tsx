
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, LayoutDashboard } from "lucide-react";

import { getCurrentOrganization } from "@/lib/get-current-organization";
import CreateEventForm from "./create-event-form";

export const metadata: Metadata = {
  title: "Create Event",
  description: "Create and manage a new event with EventFlow.",
};

export const instant = false;

export default async function CreateEventPage() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  return (
    <main className="min-h-dvh bg-[#F7F6F0] text-[#171717]">
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-2xl font-black tracking-tight">
            eventflow<span className="text-[#FF5A36]">.</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold transition hover:bg-gray-50 sm:text-sm"
          >
            <LayoutDashboard size={16} />
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-gray-500 sm:text-sm">
          <Link href="/dashboard" className="hover:text-[#FF5A36]">
            Dashboard
          </Link>
          <ChevronRight size={14} />
          <Link href="/dashboard/events" className="hover:text-[#FF5A36]">
            My Events
          </Link>
          <ChevronRight size={14} />
          <span className="font-semibold text-[#171717]">
            Create Event
          </span>
        </div>

        <div className="mb-6">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">
            Start something memorable
          </p>

          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            Create your event<span className="text-[#FF5A36]">.</span>
          </h1>

          <p className="mt-1.5 max-w-xl text-sm text-gray-500">
            Add the basic details of your event. You can customize its
            landing page and registration form next.
          </p>
        </div>

        <CreateEventForm />
      </div>
    </main>
  );
}
