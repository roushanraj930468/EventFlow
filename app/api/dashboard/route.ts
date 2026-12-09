
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";

export async function GET() {
  try {
    // 1. Check whether the user is logged in
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Fetch dashboard statistics and recent events
    const [
      totalEvents,
      publishedEvents,
      totalRegistrations,
      recentEvents,
    ] = await Promise.all([
      prisma.event.count({
        where: { organizationId: organization.id },
      }),

      prisma.event.count({
        where: {
          organizationId: organization.id,
          isPublished: true,
        },
      }),

      prisma.registration.count({
        where: {
          event: {
            organizationId: organization.id,
          },
        },
      }),

      prisma.event.findMany({
        where: { organizationId: organization.id },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          slug: true,
          eventDate: true,
          status: true,
          isPublished: true,
          _count: {
            select: {
              registrations: true,
            },
          },
        },
      }),
    ]);

    // 3. Return dashboard data
    return NextResponse.json({
      organization,
      stats: {
        totalEvents,
        publishedEvents,
        totalRegistrations,
        draftEvents: totalEvents - publishedEvents,
      },
      recentEvents,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
