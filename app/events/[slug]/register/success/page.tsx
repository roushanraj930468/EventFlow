import Link from "next/link";

export const instant = false;

export default async function RegistrationSuccessPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F6F0] px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DAF7EC] text-3xl">
          ✓
        </div>

        <h1 className="mt-6 text-2xl font-bold text-[#171717]">
          Registration submitted!
        </h1>

        <p className="mt-3 text-gray-500">
          Thank you for registering. Your registration details have been saved.
        </p>

        <Link
          href={`/events/${slug}`}
          className="mt-7 inline-flex rounded-xl bg-[#FF5A36] px-6 py-3 font-semibold text-white hover:bg-[#e94c2d]"
        >
          Back to event
        </Link>
      </div>
    </main>
  );
}