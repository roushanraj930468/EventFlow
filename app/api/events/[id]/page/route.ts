
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { eventPageSchema } from "@/lib/validations/event-page";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET LANDING PAGE CONFIGURATION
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

    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        category: true,
        eventDate: true,
        startTime: true,
        endTime: true,
        venue: true,
        location: true,
        isOnline: true,
        isPublished: true,
        page: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ event });
  } catch (error) {
    console.error("GET_EVENT_PAGE_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to load event page." },
      { status: 500 }
    );
  }
}

// CREATE OR UPDATE LANDING PAGE CONFIGURATION
export async function PUT(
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

    // Verify event ownership
    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const validation = eventPageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Please check your page details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Create page if it does not exist,
    // otherwise update the existing page.
    const page = await prisma.eventPage.upsert({
      where: {
        eventId: id,
      },
      create: {
        eventId: id,
        headline: data.headline || null,
        subheadline: data.subheadline || null,
        aboutText: data.aboutText || null,
        bannerImage: data.bannerImage || null,
        primaryColor: data.primaryColor,
        templateName: data.templateName,
      },
      update: {
        headline: data.headline || null,
        subheadline: data.subheadline || null,
        aboutText: data.aboutText || null,
        bannerImage: data.bannerImage || null,
        primaryColor: data.primaryColor,
        templateName: data.templateName,
      },
    });

    return NextResponse.json({
      message: "Landing page saved successfully.",
      page,
    });
  } catch (error) {
    console.error("SAVE_EVENT_PAGE_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to save landing page." },
      { status: 500 }
    );
  }
}
