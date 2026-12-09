
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { createAuthToken } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 1. Validate input
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    // 2. Find organization
    const organization = await prisma.organization.findUnique({
      where: {
        email: email.toLowerCase(),
      },
    });

    if (!organization) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    // 3. Compare submitted password with stored hash
    const isPasswordValid = await bcrypt.compare(
      password,
      organization.passwordHash
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    // 4. Generate JWT
    const token = await createAuthToken({
      organizationId: organization.id,
      email: organization.email,
    });

    // 5. Return response without password hash
    const response = NextResponse.json({
      message: "Login successful",
      organization: {
        id: organization.id,
        name: organization.name,
        email: organization.email,
      },
    });

    // 6. Store JWT in HTTP-only cookie
    response.cookies.set("eventflow_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { message: "Something went wrong during login" },
      { status: 500 }
    );
  }
}
