import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import RegistrationForm from "./registration-form";

export const instant = false;

export default async function RegistrationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await prisma.event.findFirst({
    where: {
      slug,
      isPublished: true,
    },
    include: {
      organization: {
        select: { name: true },
      },
      page: true,
      formFields: {
        orderBy: { sortOrder: "asc" },
      },
      ticketCategories: {
        orderBy: { price: "asc" },
      },
    },
  });

  if (!event) notFound();

  const availableTickets = event.ticketCategories.map((ticket) => ({
    id: ticket.id,
    name: ticket.name,
    description: ticket.description,
    price: Number(ticket.price),
    capacity: ticket.capacity,
    soldCount: ticket.soldCount,
  }));

  const formFields = event.formFields.map((field) => ({
    id: field.id,
    label: field.label,
    fieldType: field.fieldType,
    isRequired: field.isRequired,
    options: Array.isArray(field.options)
      ? field.options.filter(
          (option): option is string => typeof option === "string"
        )
      : [],
  }));

  return (
    <main className="min-h-screen bg-[#F7F6F0] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#FF5A36]">
            {event.organization.name}
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
            {event.page?.headline || event.title}
          </h1>

          <p className="mt-3 text-gray-600">
            {event.page?.subheadline || event.description}
          </p>

          <p className="mt-4 text-sm text-gray-500">
            {event.eventDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            {event.venue ? ` · ${event.venue}` : ""}
          </p>
        </div>

        <RegistrationForm
          slug={event.slug}
          fields={formFields}
          tickets={availableTickets}
        />
      </div>
    </main>
  );
}