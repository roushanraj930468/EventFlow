
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";

export const instant = false;

export async function GET(request: NextRequest) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const search = searchParams.get("search")?.trim() || "";
    const eventId = searchParams.get("eventId") || "ALL";
    const status = searchParams.get("status") || "ALL";

    const registrations = await prisma.registration.findMany({
      where: {
        event: {
          organizationId: organization.id,
          ...(eventId !== "ALL" ? { id: eventId } : {}),
        },
        ...(status !== "ALL" ? { status } : {}),
        ...(search
          ? {
            OR: [
              {
                fullName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
          : {}),
      },

      include: {
        event: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
        ticketCategory: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
        answers: {
          select: {
            id: true,
            fieldLabel: true,
            value: true,
          },
        },
        payments: {
          select: {
            id: true,
            amount: true,
            currency: true,
            status: true,
            utrNumber: true,
            submittedAt: true,
            verifiedAt: true,
            rejectionReason: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    const events = await prisma.event.findMany({
      where: {
        organizationId: organization.id,
      },
      select: {
        id: true,
        title: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const stats = await prisma.registration.groupBy({
      by: ["status"],
      where: {
        event: {
          organizationId: organization.id,
        },
      },
      _count: {
        id: true,
      },
    });

    const totalRegistrations = stats.reduce(
      (total, item) => total + item._count.id,
      0
    );

    const confirmedRegistrations =
      stats.find((item) => item.status === "CONFIRMED")?._count.id ?? 0;

    const pendingRegistrations =
      stats.find((item) => item.status === "PENDING_PAYMENT")?._count.id ?? 0;

    return NextResponse.json({
      registrations,
      events,
      stats: {
        total: totalRegistrations,
        confirmed: confirmedRegistrations,
        pending: pendingRegistrations,
      },
    });
  } catch (error) {
    console.error("Get registrations error:", error);

    return NextResponse.json(
      { error: "Unable to fetch registrations." },
      { status: 500 }
    );
  }
}
