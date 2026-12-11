import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(20).optional().default(""),
  ticketCategoryId: z.string().uuid().nullable().optional(),
  answers: z
    .array(
      z.object({
        formFieldId: z.string().uuid(),
        value: z.string().max(2000),
      })
    )
    .default([]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();

    const validation = registrationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Please check your registration details." },
        { status: 400 }
      );
    }

    const data = validation.data;

    const event = await prisma.event.findFirst({
      where: {
        slug,
        isPublished: true,
      },
      include: {
        formFields: true,
        ticketCategories: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found or registration is closed." },
        { status: 404 }
      );
    }

    // Validate ticket selection.
    if (event.ticketCategories.length > 0 && !data.ticketCategoryId) {
      return NextResponse.json(
        { error: "Please select a ticket category." },
        { status: 400 }
      );
    }

    const selectedTicket = data.ticketCategoryId
      ? event.ticketCategories.find(
        (ticket) => ticket.id === data.ticketCategoryId
      )
      : null;

    if (data.ticketCategoryId && !selectedTicket) {
      return NextResponse.json(
        { error: "Invalid ticket category." },
        { status: 400 }
      );
    }

    // Validate custom form answers against the event's actual fields.
    const fieldMap = new Map(
      event.formFields.map((field) => [field.id, field])
    );

    const submittedAnswerIds = new Set<string>();

    for (const answer of data.answers) {
      if (submittedAnswerIds.has(answer.formFieldId)) {
        return NextResponse.json(
          { error: "Duplicate form field answer." },
          { status: 400 }
        );
      }

      submittedAnswerIds.add(answer.formFieldId);

      const field = fieldMap.get(answer.formFieldId);

      if (!field) {
        return NextResponse.json(
          { error: "Invalid form field submitted." },
          { status: 400 }
        );
      }

      if (field.isRequired && !answer.value.trim()) {
        return NextResponse.json(
          { error: `${field.label} is required.` },
          { status: 400 }
        );
      }

      if (
        field.fieldType === "EMAIL" &&
        answer.value &&
        !z.string().email().safeParse(answer.value).success
      ) {
        return NextResponse.json(
          { error: `Please enter a valid email for ${field.label}.` },
          { status: 400 }
        );
      }

      if (
        field.fieldType === "NUMBER" &&
        answer.value &&
        !Number.isFinite(Number(answer.value))
      ) {
        return NextResponse.json(
          { error: `${field.label} must be a valid number.` },
          { status: 400 }
        );
      }

      if (field.fieldType === "DROPDOWN" && answer.value) {
        const options = Array.isArray(field.options)
          ? field.options
          : [];

        if (!options.includes(answer.value)) {
          return NextResponse.json(
            { error: `Invalid option selected for ${field.label}.` },
            { status: 400 }
          );
        }
      }
    }

    // Also check required fields that were not submitted at all.
    for (const field of event.formFields) {
      if (field.isRequired && !submittedAnswerIds.has(field.id)) {
        return NextResponse.json(
          { error: `${field.label} is required.` },
          { status: 400 }
        );
      }
    }

    // Reserve capacity and create the registration in one transaction.
    const registration = await prisma.$transaction(async (tx) => {
      if (selectedTicket) {
        const capacityUpdate = await tx.ticketCategory.updateMany({
          where: {
            id: selectedTicket.id,
            eventId: event.id,
            soldCount: {
              lt: selectedTicket.capacity,
            },
          },
          data: {
            soldCount: {
              increment: 1,
            },
          },
        });

        if (capacityUpdate.count === 0) {
          throw new Error("TICKET_SOLD_OUT");
        }
      }


      return tx.registration.create({
        data: {
          eventId: event.id,
          ticketCategoryId: selectedTicket?.id ?? null,
          fullName: data.fullName,
          email: data.email.toLowerCase(),
          phone: data.phone || null,

          status:
            selectedTicket && Number(selectedTicket.price) > 0
              ? "PENDING_PAYMENT"
              : "CONFIRMED",

          answers: {
            create: data.answers.map((answer) => ({
              formFieldId: answer.formFieldId,
              fieldLabel: fieldMap.get(answer.formFieldId)!.label,
              value: answer.value,
            })),
          },

          // Create a payment record for paid tickets
          ...(selectedTicket && Number(selectedTicket.price) > 0
            ? {
              payments: {
                create: {
                  amount: selectedTicket.price,
                  currency: "INR",
                  status: "PENDING",
                },
              },
            }
            : {}),
        },

        select: {
          id: true,
          fullName: true,
          email: true,
          status: true,
          createdAt: true,

          payments: {
            select: {
              id: true,
              amount: true,
              currency: true,
              status: true,
            },
          },
        },
      });

    });

    return NextResponse.json(
      {
        message: "Registration successful.",
        registration,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "TICKET_SOLD_OUT") {
      return NextResponse.json(
        { error: "Sorry, this ticket category is sold out." },
        { status: 409 }
      );
    }

    console.error("Registration error:", error);

    return NextResponse.json(
      { error: "Unable to complete registration. Please try again." },
      { status: 500 }
    );
  }
}