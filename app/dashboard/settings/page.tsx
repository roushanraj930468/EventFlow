
import { redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import SettingsPage from "./settings-page";

export const instant = false;

export default async function Page() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  return <SettingsPage organization={organization} />;
}
