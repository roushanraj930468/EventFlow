
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const publishSchema = z.object({
  isPublished: z.boolean(),
});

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

    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: {
        id: true,
        slug: true,
        isPublished: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    const body: unknown = await request.json();
    const validation = publishSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Please provide a valid publish status." },
        { status: 400 }
      );
    }

    const { isPublished } = validation.data;

    const updatedEvent = await prisma.event.update({
      where: { id: event.id },
      data: {
        isPublished,
        status: isPublished ? "PUBLISHED" : "DRAFT",
      },
      select: {
        id: true,
        title: true,
        slug: true,
        isPublished: true,
        status: true,
      },
    });

    return NextResponse.json({
      message: isPublished
        ? "Event published successfully."
        : "Event unpublished successfully.",
      event: updatedEvent,
      publicUrl: isPublished
        ? `/events/${updatedEvent.slug}`
        : null,
    });
  } catch (error) {
    console.error("PUBLISH_EVENT_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to update event publishing status." },
      { status: 500 }
    );
  }
}
