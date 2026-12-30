import { Suspense } from "react";
import { PaymentStatusView } from "@/components/payment-status-view";

async function PaymentStatusRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PaymentStatusView bookingId={id} />;
}

export default function BookingPaymentStatusPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="page-wrap inner-page"><p>পেমেন্টের অবস্থা যাচাই হচ্ছে…</p></main>}><PaymentStatusRoute params={params} /></Suspense>;
}
