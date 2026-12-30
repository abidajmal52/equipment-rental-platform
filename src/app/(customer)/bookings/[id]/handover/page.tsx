import { Suspense } from "react";
import { BookingHandoverView } from "@/components/booking-handover-view";

async function BookingHandoverRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingHandoverView bookingId={id} />;
}

export default function BookingHandoverPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="page-wrap inner-page"><p>হস্তান্তরের তথ্য লোড হচ্ছে…</p></main>}>
      <BookingHandoverRoute params={params} />
    </Suspense>
  );
}
