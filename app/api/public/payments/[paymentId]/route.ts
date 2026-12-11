
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ paymentId: string }> }
) {
  try {
    const { paymentId } = await params;

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      select: {
        id: true,
        amount: true,
        currency: true,
        status: true,
        registration: {
          select: {
            status: true,
            event: {
              select: {
                title: true,
                upiId: true,
                upiQrCode: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found." },
        { status: 404 }
      );
    }

    const { event } = payment.registration;

    if (!event.upiId || !event.upiQrCode) {
      return NextResponse.json(
        { error: "Organizer has not configured UPI payment details." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin.storage
      .from("event-payment-qr")
      .createSignedUrl(event.upiQrCode, 3600);

    if (error || !data?.signedUrl) {
      throw new Error("Unable to generate QR code URL.");
    }

    return NextResponse.json({
      payment: {
        id: payment.id,
        amount: payment.amount.toString(),
        currency: payment.currency,
        status: payment.status,
      },
      registrationStatus: payment.registration.status,
      event: {
        title: event.title,
        upiId: event.upiId,
        qrCodeUrl: data.signedUrl,
      },
    });
  } catch (error) {
    console.error("Payment details error:", error);

    return NextResponse.json(
      { error: "Unable to load payment details." },
      { status: 500 }
    );
  }
}
