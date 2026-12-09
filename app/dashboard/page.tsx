
import { redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import LogoutButton from "./logout-button";

export default async function DashboardPage() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            EventFlow Dashboard
          </h1>
          <LogoutButton />
        </header>

        <section className="mt-10 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            Welcome, {organization.name}!
          </h2>
          <p className="mt-2 text-gray-500">
            Manage your events from one place.
          </p>

          <div className="mt-6 rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">
              Organization email
            </p>
            <p className="font-medium">{organization.email}</p>
          </div>
        </section>
      </div>
    </main>
  );
}
