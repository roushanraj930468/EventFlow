
import { redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import PaymentSettingsForm from "./payment-settings-form";

export const instant = false;

export default async function PaymentSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  const { id } = await params;

  return (
    <main className="min-h-screen bg-[#F7F6F0] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FF5A36]">
          Event settings
        </p>

        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#171717]">
          UPI payment settings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Configure how participants pay for your event tickets.
        </p>

        <div className="mt-8 rounded-2xl border border-[#E9E5D9] bg-white p-5 sm:p-8">
          <PaymentSettingsForm eventId={id} />
        </div>
      </div>
    </main>
  );
}
