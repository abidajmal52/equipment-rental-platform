import { ItemDetailsView } from "@/components/item-details-view";
import { Suspense } from "react";

async function ItemDetailsRoute({ params }: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ItemDetailsView itemId={id} />;
}

export default function ItemDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Suspense fallback={<main className="page-wrap inner-page"><p>সরঞ্জামের তথ্য লোড হচ্ছে…</p></main>}><ItemDetailsRoute params={params} /></Suspense>;
}
