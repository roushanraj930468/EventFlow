
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";

export const instant = false;

export async function GET(request: NextRequest) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const period = request.nextUrl.searchParams.get("period") || "7d";

    const days =
      period === "30d" ? 30 : period === "90d" ? 90 : 7;

    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (days - 1));

    const [
      totalEvents,
      publishedEvents,
      totalRegistrations,
      registrations,
      events,
      tickets,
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
          event: { organizationId: organization.id },
        },
      }),

      prisma.registration.findMany({
        where: {
          event: { organizationId: organization.id },
        },
        select: {
          status: true,
          createdAt: true,
          event: {
            select: { id: true, title: true },
          },
        },
      }),

      prisma.event.findMany({
        where: { organizationId: organization.id },
        select: {
          id: true,
          title: true,
          isPublished: true,
          ticketCategories: {
            select: {
              capacity: true,
              soldCount: true,
              price: true,
            },
          },
          _count: {
            select: { registrations: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),

      prisma.ticketCategory.findMany({
        where: {
          event: { organizationId: organization.id },
        },
        select: {
          capacity: true,
          soldCount: true,
        },
      }),
    ]);

    const confirmed = registrations.filter(
      (item) => item.status === "CONFIRMED"
    ).length;

    const pending = registrations.filter(
      (item) => item.status === "PENDING_PAYMENT"
    ).length;

    const other = totalRegistrations - confirmed - pending;

    // Registration trend for selected period.
    const trendMap = new Map<string, number>();

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      trendMap.set(key, 0);
    }

    registrations.forEach((registration) => {
      const date = registration.createdAt;
      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      if (trendMap.has(key)) {
        trendMap.set(key, (trendMap.get(key) || 0) + 1);
      }
    });

    const registrationTrend = Array.from(
      trendMap,
      ([date, count]) => ({
        date,
        count,
      })
    );

    // Event-wise registration comparison.
    const eventPerformance = events
      .map((event) => ({
        id: event.id,
        title: event.title,
        registrations: event._count.registrations,
        isPublished: event.isPublished,
      }))
      .sort((a, b) => b.registrations - a.registrations)
      .slice(0, 5);

    // Ticket capacity statistics.
    const totalCapacity = tickets.reduce(
      (sum, ticket) => sum + ticket.capacity,
      0
    );

    const soldTickets = tickets.reduce(
      (sum, ticket) => sum + ticket.soldCount,
      0
    );

    const availableTickets = Math.max(
      0,
      totalCapacity - soldTickets
    );

    const ticketUtilization =
      totalCapacity > 0
        ? Math.round((soldTickets / totalCapacity) * 100)
        : 0;

    return NextResponse.json({
      stats: {
        totalEvents,
        publishedEvents,
        totalRegistrations,
        confirmed,
        pending,
        other,
      },
      registrationTrend,
      eventPerformance,
      ticketStats: {
        totalCapacity,
        soldTickets,
        availableTickets,
        ticketUtilization,
      },
      statusBreakdown: [
        { label: "Confirmed", value: confirmed },
        { label: "Pending payment", value: pending },
        { label: "Other", value: other },
      ],
    });
  } catch (error) {
    console.error("Analytics API error:", error);

    return NextResponse.json(
      { error: "Unable to load analytics." },
      { status: 500 }
    );
  }
}
