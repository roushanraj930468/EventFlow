
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import { createEventSchema } from "@/lib/validations/events";

function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

async function generateUniqueSlug(title: string) {
    const baseSlug = slugify(title) || "event";

    let slug = baseSlug;
    let counter = 1;

    while (
        await prisma.event.findUnique({
            where: { slug },
            select: { id: true },
        })
    ) {
        counter++;
        slug = `${baseSlug}-${counter}`;
    }

    return slug;
}

export async function POST(request: NextRequest) {
    try {
        // 1. Check authentication
        const organization = await getCurrentOrganization();

        if (!organization) {
            return NextResponse.json(
                { message: "Unauthorized. Please login again." },
                { status: 401 }
            );
        }

        // 2. Read request body
        const body = await request.json();

        // 3. Validate request data
        const validation = createEventSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Please check your event details.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        // 4. Generate unique slug
        const slug = await generateUniqueSlug(data.title);

        // 5. Create event in database
        const event = await prisma.event.create({
            data: {
                organizationId: organization.id,

                title: data.title,
                description: data.description || null,
                category: data.category || null,

                slug,

                // Store the selected calendar date consistently
                eventDate: new Date(`${data.eventDate}T00:00:00.000Z`),

                startTime: data.startTime || null,
                endTime: data.endTime || null,

                venue: data.isOnline ? null : data.venue || null,
                location: data.isOnline ? null : data.location || null,

                isOnline: data.isOnline,

                status: "DRAFT",
                isPublished: false,
            },

            select: {
                id: true,
                title: true,
                slug: true,
                eventDate: true,
                status: true,
                isPublished: true,
                createdAt: true,
            },
        });

        // 6. Return successful response
        return NextResponse.json(
            {
                message: "Event created successfully.",
                event,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("CREATE_EVENT_ERROR:", error);

        return NextResponse.json(
            { message: "Something went wrong while creating the event." },
            { status: 500 }
        );
    }
}


export async function GET(request: NextRequest) {
    try {
        const organization = await getCurrentOrganization();

        if (!organization) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);

        const search = searchParams.get("search")?.trim() || "";
        const status = searchParams.get("status") || "ALL";

        const where = {
            organizationId: organization.id,

            ...(status === "PUBLISHED" ? { isPublished: true } : {}),
            ...(status === "DRAFT" ? { isPublished: false } : {}),

            ...(search
                ? {
                    title: {
                        contains: search,
                        mode: "insensitive" as const,
                    },
                }
                : {}),
        };

        const [events, total, published, registrations] =
            await Promise.all([
                prisma.event.findMany({
                    where,
                    orderBy: { createdAt: "desc" },
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                        description: true,
                        category: true,
                        eventDate: true,
                        startTime: true,
                        endTime: true,
                        venue: true,
                        location: true,
                        isOnline: true,
                        status: true,
                        isPublished: true,
                        createdAt: true,
                        _count: {
                            select: {
                                registrations: true,
                            },
                        },
                    },
                }),

                prisma.event.count({
                    where: { organizationId: organization.id },
                }),

                prisma.event.count({
                    where: {
                        organizationId: organization.id,
                        isPublished: true,
                    },
                }),

                prisma.registration.count({
                    where: {
                        event: { organizationId: organization.id },
                    },
                }),
            ]);

        return NextResponse.json({
            events,
            stats: {
                total,
                published,
                draft: total - published,
                registrations,
            },
        });
    } catch (error) {
        console.error("GET_EVENTS_ERROR:", error);

        return NextResponse.json(
            { message: "Unable to fetch events." },
            { status: 500 }
        );
    }
}

