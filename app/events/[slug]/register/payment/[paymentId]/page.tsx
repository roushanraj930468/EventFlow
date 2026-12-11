
import PaymentForm from "./payment-form";

export const instant = false;

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ slug: string; paymentId: string }>;
}) {
  const { slug, paymentId } = await params;

  return (
    <main className="min-h-screen bg-[#F7F6F0] px-4 py-12">
      <div className="mx-auto max-w-xl">
        <PaymentForm
          slug={slug}
          paymentId={paymentId}
        />
      </div>
    </main>
  );
}
