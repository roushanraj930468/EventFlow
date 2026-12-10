
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import TicketManager from "./ticket-manager";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function TicketsPage({ params }: Props) {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  const { id } = await params;

  const event = await prisma.event.findFirst({
    where: {
      id,
      organizationId: organization.id,
    },
    select: {
      id: true,
      title: true,
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <TicketManager
      eventId={event.id}
      eventTitle={event.title}
    />
  );
}
