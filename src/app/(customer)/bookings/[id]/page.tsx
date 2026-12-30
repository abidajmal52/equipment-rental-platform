import { Suspense } from "react";
import { BookingDetailView } from "@/components/booking-detail-view";

async function BookingDetailsRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingDetailView bookingId={id} />;
}

export default function BookingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="page-wrap inner-page"><p>বুকিংয়ের তথ্য লোড হচ্ছে…</p></main>}><BookingDetailsRoute params={params} /></Suspense>;
}
