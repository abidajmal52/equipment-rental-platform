import { Suspense } from "react";
import { BookingReturnView } from "@/components/booking-return-view";

async function BookingReturnRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingReturnView bookingId={id} />;
}

export default function BookingReturnPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main className="page-wrap inner-page"><p>ফেরতের তথ্য লোড হচ্ছে…</p></main>}>
    <BookingReturnRoute params={params} />
  </Suspense>;
}
