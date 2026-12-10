
import { redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/get-current-organization";
import RegistrationFormBuilder from "./registration-form-builder";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function FormBuilderPage({ params }: Props) {
  const organization = await getCurrentOrganization();

  if (!organization) {
    redirect("/login");
  }

  const { id } = await params;

  return <RegistrationFormBuilder eventId={id} />;
}
