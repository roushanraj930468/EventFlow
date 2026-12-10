
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { createEventSchema } from "@/lib/validations/events";


type RouteContext = {
  params: Promise<{ id: string }>;
};

// UPDATE EVENT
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

    const { id } = await params;

    // Verify event ownership before updating
    const existingEvent = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: { id: true },
    });

    if (!existingEvent) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = createEventSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Please check your event details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Update only this organization's event
    const event = await prisma.event.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description || null,
        category: data.category || null,
        eventDate: new Date(`${data.eventDate}T00:00:00.000Z`),
        startTime: data.startTime || null,
        endTime: data.endTime || null,
        venue: data.isOnline ? null : data.venue || null,
        location: data.isOnline ? null : data.location || null,
        isOnline: data.isOnline,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        eventDate: true,
        isPublished: true,
        status: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      message: "Event updated successfully.",
      event,
    });
  } catch (error) {
    console.error("UPDATE_EVENT_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to update event." },
      { status: 500 }
    );
  }
}

// DELETE EVENT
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

    const { id } = await params;

    // Delete only if the event belongs to this organization
    const result = await prisma.event.deleteMany({
      where: {
        id,
        organizationId: organization.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE_EVENT_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to delete event." },
      { status: 500 }
    );
  }
}
