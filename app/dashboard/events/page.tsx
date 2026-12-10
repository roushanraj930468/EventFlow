
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentOrganization } from "@/lib/get-current-organization";
import EventsList from "./events-list";


export const metadata: Metadata = {
  title: "My Events",
  description: "Manage your events with EventFlow.",
};

export const instant = false;

export default async function EventsPage() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  return <EventsList />;
}
