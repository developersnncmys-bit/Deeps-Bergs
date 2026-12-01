import { Suspense } from "react";
import { RentalDetailClient } from "./RentalDetailClient";

export default function RentalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="px-6 py-16">
          <div className="h-6 w-40 animate-pulse rounded bg-line" />
        </div>
      }
    >
      <RentalDetailResolver params={params} />
    </Suspense>
  );
}

async function RentalDetailResolver({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RentalDetailClient id={id} />;
}
