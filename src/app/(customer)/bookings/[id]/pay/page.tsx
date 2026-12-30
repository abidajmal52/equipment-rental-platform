import { Suspense } from "react";
import { PaymentCheckoutView } from "@/components/payment-checkout-view";

async function PaymentCheckoutRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PaymentCheckoutView bookingId={id} />;
}

export default function BookingPaymentPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="page-wrap inner-page"><p>পেমেন্টের তথ্য লোড হচ্ছে…</p></main>}><PaymentCheckoutRoute params={params} /></Suspense>;
}
