import { Suspense } from "react";
import { BookingAgreementView } from "@/components/booking-agreement-view";

async function AgreementRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingAgreementView bookingId={id} />;
}

export default function BookingAgreementPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="page-wrap inner-page"><p>চুক্তির তথ্য লোড হচ্ছে…</p></main>}><AgreementRoute params={params} /></Suspense>;
}
