import { Suspense } from "react";
import type { Metadata } from "next";

import { TicketDetailsView } from "@/components/tickets/ticket-details-view";

export const metadata: Metadata = {
  title: "Ticket Details",
  description:
    "Manage ticket assignment, status, priority, and support responses.",
};

async function SupportTicketDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketDetailsView ticketId={id} mode="support" />;
}

export default function SupportTicketDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-4 sm:p-6">
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      }
    >
      <SupportTicketDetailsLoader params={params} />
    </Suspense>
  );
}
