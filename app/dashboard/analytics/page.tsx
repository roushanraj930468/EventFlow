import { redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import AnalyticsDashboard from "./analytics-dashboard";

export const instant = false;

export default async function AnalyticsPage() {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  return <AnalyticsDashboard />;
}