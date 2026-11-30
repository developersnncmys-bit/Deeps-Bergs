import { Suspense } from "react";
import { TicketDetailClient } from "./TicketDetailClient";

export default function TicketDetailPage({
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
      <TicketResolver params={params} />
    </Suspense>
  );
}

async function TicketResolver({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketDetailClient id={id} />;
}
