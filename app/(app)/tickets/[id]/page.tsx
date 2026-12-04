import { Suspense } from "react";
import type { Metadata } from "next";

import { TicketDetailsView } from "@/components/tickets/ticket-details-view";

export const metadata: Metadata = {
  title: "Ticket Details",
  description: "View ticket details, status updates, and comments.",
};

async function EmployeeTicketDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TicketDetailsView ticketId={id} mode="employee" />;
}

export default function EmployeeTicketDetailsPage({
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
      <EmployeeTicketDetailsLoader params={params} />
    </Suspense>
  );
}
