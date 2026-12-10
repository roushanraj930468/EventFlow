
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { ticketCategorySchema } from "@/lib/validations/ticket-category";

type RouteContext = {
  params: Promise<{
    id: string;
    ticketId: string;
  }>;
};

async function getOwnedTicket(
  eventId: string,
  ticketId: string,
  organizationId: string
) {
  return prisma.ticketCategory.findFirst({
    where: {
      id: ticketId,
      eventId,
      event: {
        organizationId,
      },
    },
  });
}

// PATCH: Update ticket category
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, ticketId } = await params;

    const existingTicket = await getOwnedTicket(
      id,
      ticketId,
      organization.id
    );

    if (!existingTicket) {
      return NextResponse.json(
        { message: "Ticket category not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = ticketCategorySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Invalid ticket details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    if (data.capacity < existingTicket.soldCount) {
      return NextResponse.json(
        {
          message: `Capacity cannot be less than ${existingTicket.soldCount} tickets already sold.`,
        },
        { status: 400 }
      );
    }

    const ticket = await prisma.ticketCategory.update({
      where: { id: ticketId },
      data: {
        name: data.name,
        description: data.description || null,
        price: data.price,
        capacity: data.capacity,
      },
    });

    return NextResponse.json({
      message: "Ticket category updated successfully.",
      ticket,
    });
  } catch (error) {
    console.error("UPDATE_TICKET_CATEGORY_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to update ticket category." },
      { status: 500 }
    );
  }
}

// DELETE: Delete ticket category
export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, ticketId } = await params;

    const existingTicket = await getOwnedTicket(
      id,
      ticketId,
      organization.id
    );

    if (!existingTicket) {
      return NextResponse.json(
        { message: "Ticket category not found." },
        { status: 404 }
      );
    }

    if (existingTicket.soldCount > 0) {
      return NextResponse.json(
        {
          message:
            "This ticket category has existing sales and cannot be deleted.",
        },
        { status: 400 }
      );
    }

    await prisma.ticketCategory.delete({
      where: { id: ticketId },
    });

    return NextResponse.json({
      message: "Ticket category deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE_TICKET_CATEGORY_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to delete ticket category." },
      { status: 500 }
    );
  }
}
