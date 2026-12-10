
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyAuthToken } from "@/lib/auth";

export async function getCurrentOrganization() {
  try {
    const cookieStore = await cookies();

    const token = cookieStore.get("eventflow_token")?.value;

    if (!token) {
      return null;
    }

    const payload = await verifyAuthToken(token);

    if (typeof payload.organizationId !== "string") {
      return null;
    }

    const organization = await prisma.organization.findUnique({
      where: {
        id: payload.organizationId,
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

    return organization;
  } catch {
    return null;
  }
}
