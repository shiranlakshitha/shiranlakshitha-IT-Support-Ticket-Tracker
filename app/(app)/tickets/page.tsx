import { Suspense } from "react";
import type { Metadata } from "next";

import { MyTicketsView } from "@/components/tickets/my-tickets-view";

export const metadata: Metadata = {
  title: "My Tickets",
  description:
    "View, search, and filter the IT support tickets you have submitted.",
};

export default function MyTicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl p-4 sm:p-6">
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      }
    >
      <MyTicketsView />
    </Suspense>
  );
}
