
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { formFieldSchema } from "@/lib/validations/form-field";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function verifyEventOwnership(eventId: string, organizationId: string) {
  return prisma.event.findFirst({
    where: {
      id: eventId,
      organizationId,
    },
    select: { id: true },
  });
}

// GET: Fetch all registration fields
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

    const fields = await prisma.formField.findMany({
      where: { eventId: id },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({ fields });
  } catch (error) {
    console.error("GET_FORM_FIELDS_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to fetch form fields." },
      { status: 500 }
    );
  }
}

// POST: Add a registration field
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
    const validation = formFieldSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Invalid form field.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    const lastField = await prisma.formField.aggregate({
      where: { eventId: id },
      _max: { sortOrder: true },
    });

    const field = await prisma.formField.create({
      data: {
        eventId: id,
        label: data.label,
        fieldType: data.fieldType,
        isRequired: data.isRequired,
        options:
          data.fieldType === "DROPDOWN"
            ? data.options
            : undefined,
        sortOrder: (lastField._max.sortOrder ?? -1) + 1,
      },
    });

    return NextResponse.json(
      {
        message: "Form field added successfully.",
        field,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE_FORM_FIELD_ERROR:", error);

    return NextResponse.json(
      { message: "Unable to add form field." },
      { status: 500 }
    );
  }
}
