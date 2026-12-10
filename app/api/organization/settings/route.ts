
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";

const settingsSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(20).nullable(),
  description: z.string().trim().max(500).nullable(),
  logo: z.union([z.string().url(), z.literal("")]).nullable(),
});

export async function PATCH(request: NextRequest) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Please check your profile details.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updatedOrganization = await prisma.organization.update({
      where: { id: organization.id },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone || null,
        description: parsed.data.description || null,
        logo: parsed.data.logo || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        description: true,
        logo: true,
      },
    });

    return NextResponse.json({
      message: "Organization profile updated successfully.",
      organization: updatedOrganization,
    });
  } catch (error) {
    console.error("Settings update error:", error);

    return NextResponse.json(
      { message: "Unable to update settings. Please try again." },
      { status: 500 }
    );
  }
}
