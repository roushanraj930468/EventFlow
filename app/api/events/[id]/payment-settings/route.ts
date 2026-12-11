
import { NextRequest, NextResponse } from "next/server";
import { Buffer } from "node:buffer";
import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { supabaseAdmin } from "@/lib/supabase-admin";

const BUCKET_NAME = "event-payment-qr";
const MAX_FILE_SIZE = 2 * 1024 * 1024;

const allowedTypes = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;


// POST: Upload QR and save UPI settings
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: eventId } = await params;

    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        organizationId: organization.id,
      },
      select: {
        id: true,
        upiQrCode: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found" },
        { status: 404 }
      );
    }

    const formData = await request.formData();

    const upiId = formData.get("upiId");
    const file = formData.get("qrCode");

    if (
      typeof upiId !== "string" ||
      !upiRegex.test(upiId.trim())
    ) {
      return NextResponse.json(
        { message: "Please enter a valid UPI ID" },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "QR image is required" },
        { status: 400 }
      );
    }

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { message: "Only PNG, JPEG and WebP images are allowed" },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "Image must be smaller than 2 MB" },
        { status: 400 }
      );
    }

    const extensionMap: Record<string, string> = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    };

    const extension = extensionMap[file.type];
    const filePath = `${organization.id}/${eventId}/${randomUUID()}.${extension}`;

    const fileBuffer = Buffer.from(await file.arrayBuffer());

    // Upload to private Supabase bucket
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("SUPABASE UPLOAD ERROR:", {
        message: uploadError.message,
        name: uploadError.name,
      });

      return NextResponse.json(
        { message: uploadError.message },
        { status: 500 }
      );
    }

    try {
      await prisma.event.update({
        where: { id: eventId },
        data: {
          upiId: upiId.trim(),
          upiQrCode: filePath,
        },
      });
    } catch (error) {
      // Remove newly uploaded file if database update fails
      await supabaseAdmin.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      throw error;
    }

    // Remove previous QR after successful database update
    if (event.upiQrCode) {
      await supabaseAdmin.storage
        .from(BUCKET_NAME)
        .remove([event.upiQrCode]);
    }

    return NextResponse.json(
      {
        message: "UPI payment settings saved successfully",
        upiId: upiId.trim(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Payment settings error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}



export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const organization = await getCurrentOrganization();

    if (!organization) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: eventId } = await params;

    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        organizationId: organization.id,
      },
      select: {
        upiId: true,
        upiQrCode: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found" },
        { status: 404 }
      );
    }

    let qrCodeUrl: string | null = null;

    if (event.upiQrCode) {
      const { data, error } = await supabaseAdmin.storage
        .from(BUCKET_NAME)
        .createSignedUrl(event.upiQrCode, 3600);

      if (error) {
        console.error("Supabase signed URL error:", error.message);

        return NextResponse.json(
          { message: "Unable to generate QR image URL" },
          { status: 500 }
        );
      }

      qrCodeUrl = data.signedUrl;
    }

    return NextResponse.json({
      upiId: event.upiId,
      qrCodeUrl,
    });
  } catch (error) {
    console.error("Get payment settings error:", error);

    return NextResponse.json(
      { message: "Unable to fetch payment settings" },
      { status: 500 }
    );
  }
}


