
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentOrganization } from "@/lib/get-current-organization";
import PageBuilder from "./page-builder";

export const metadata: Metadata = {
  title: "Landing Page Builder",
  description: "Customize your event landing page.",
};

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function BuilderPage({ params }: Props) {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  const { id } = await params;

  return <PageBuilder eventId={id} />;
}
