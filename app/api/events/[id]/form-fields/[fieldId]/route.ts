
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { formFieldSchema } from "@/lib/validations/form-field";
import { Prisma } from "@/app/generated/prisma/client";

type RouteContext = {
    params: Promise<{
        id: string;
        fieldId: string;
    }>;
};

async function getOwnedField(
    eventId: string,
    fieldId: string,
    organizationId: string
) {
    return prisma.formField.findFirst({
        where: {
            id: fieldId,
            eventId,
            event: {
                organizationId,
            },
        },
    });
}

// PATCH: Update a field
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

        const { id, fieldId } = await params;

        const existingField = await getOwnedField(
            id,
            fieldId,
            organization.id
        );

        if (!existingField) {
            return NextResponse.json(
                { message: "Form field not found." },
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

        const field = await prisma.formField.update({
            where: { id: fieldId },
            data: {
                label: data.label,
                fieldType: data.fieldType,
                isRequired: data.isRequired,
                options:
                    data.fieldType === "DROPDOWN"
                        ? data.options
                        : Prisma.DbNull,
            },
        });

        return NextResponse.json({
            message: "Form field updated successfully.",
            field,
        });
    } catch (error) {
        console.error("UPDATE_FORM_FIELD_ERROR:", error);

        return NextResponse.json(
            { message: "Unable to update form field." },
            { status: 500 }
        );
    }
}

// DELETE: Remove a field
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

        const { id, fieldId } = await params;

        const existingField = await getOwnedField(
            id,
            fieldId,
            organization.id
        );

        if (!existingField) {
            return NextResponse.json(
                { message: "Form field not found." },
                { status: 404 }
            );
        }

        await prisma.formField.delete({
            where: { id: fieldId },
        });

        return NextResponse.json({
            message: "Form field deleted successfully.",
        });
    } catch (error) {
        console.error("DELETE_FORM_FIELD_ERROR:", error);

        return NextResponse.json(
            { message: "Unable to delete form field." },
            { status: 500 }
        );
    }
}
