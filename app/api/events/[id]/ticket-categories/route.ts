
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { ticketCategorySchema } from "@/lib/validations/ticket-category";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function verifyEventOwnership(
  eventId: string,
  organizationId: string
) {
  return prisma.event.findFirst({
    where: {
      id: eventId,
      organizationId,
    },
    select: { id: true },
  });
}

// GET: Fetch ticket categories
export async function GET(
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

    const { id } = await params;

    const event = await verifyEventOwnership(id, organization.id);

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    const tickets = await prisma.ticketCategory.findMany({
      where: { eventId: id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("GET_TICKET_CATEGORIES_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to fetch ticket categories." },
      { status: 500 }
    );
  }
}

// POST: Create a ticket category
export async function POST(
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

    const { id } = await params;

    const event = await verifyEventOwnership(id, organization.id);

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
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

    const ticket = await prisma.ticketCategory.create({
      data: {
        eventId: id,
        name: data.name,
        description: data.description || null,
        price: data.price,
        capacity: data.capacity,
        soldCount: 0,
      },
    });

    return NextResponse.json(
      {
        message: "Ticket category created successfully.",
        ticket,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE_TICKET_CATEGORY_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to create ticket category." },
      { status: 500 }
    );
  }
}
