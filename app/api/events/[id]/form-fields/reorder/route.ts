
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("fieldIds" in body) ||
      !Array.isArray(body.fieldIds) ||
      !body.fieldIds.every((fieldId) => typeof fieldId === "string") ||
      new Set(body.fieldIds).size !== body.fieldIds.length
    ) {
      return NextResponse.json(
        { message: "Invalid field order." },
        { status: 400 }
      );
    }

    const fieldIds = body.fieldIds as string[];

    const existingFields = await prisma.formField.findMany({
      where: { eventId: id },
      select: { id: true },
    });

    const existingIds = new Set(existingFields.map((field) => field.id));

    if (
      fieldIds.length !== existingIds.size ||
      fieldIds.some((fieldId) => !existingIds.has(fieldId))
    ) {
      return NextResponse.json(
        { message: "Field order does not match this event's fields." },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      fieldIds.map((fieldId, index) =>
        prisma.formField.update({
          where: { id: fieldId },
          data: { sortOrder: index },
        })
      )
    );

    return NextResponse.json({
      message: "Form fields reordered successfully.",
    });
  } catch (error) {
    console.error("REORDER_FORM_FIELDS_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to reorder fields." },
      { status: 500 }
    );
  }
}
