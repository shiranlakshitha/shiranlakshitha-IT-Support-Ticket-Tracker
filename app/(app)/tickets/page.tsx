import type { Metadata } from "next";

import { MyTicketsView } from "@/components/tickets/my-tickets-view";

export const metadata: Metadata = {
  title: "My Tickets",
  description:
    "View, search, and filter the IT support tickets you have submitted.",
};

export default function MyTicketsPage() {
  return <MyTicketsView />;
}
