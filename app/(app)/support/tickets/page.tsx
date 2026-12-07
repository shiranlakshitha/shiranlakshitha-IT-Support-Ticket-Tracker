import { Suspense } from "react";
import type { Metadata } from "next";

import { SupportTicketsView } from "@/components/tickets/support-tickets-view";

export const metadata: Metadata = {
  title: "Support Tickets",
  description:
    "Browse, search, filter, assign, and manage all employee IT support tickets.",
};

export default function SupportTicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl p-4 sm:p-6">
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      }
    >
      <SupportTicketsView />
    </Suspense>
  );
}
