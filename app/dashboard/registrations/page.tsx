
import { redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import RegistrationsList from "./registrations-list";

export const instant = false;

export default async function RegistrationsPage() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#F7F6F0] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF5A36]">
            Event management
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#171717]">
            Registrations
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage participants registered for your events.
          </p>
        </div>

        <RegistrationsList />
      </div>
    </div>
  );
}
