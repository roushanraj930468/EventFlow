
import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/get-current-organization";

export async function GET() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  return NextResponse.json({
    message: "Authenticated",
    organization,
  });
}
