import type { Metadata } from "next";

import { SupportTicketsView } from "@/components/tickets/support-tickets-view";

export const metadata: Metadata = {
  title: "Support Tickets",
  description:
    "Browse, search, filter, assign, and manage all employee IT support tickets.",
};

export default function SupportTicketsPage() {
  return <SupportTicketsView />;
}
