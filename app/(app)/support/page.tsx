import type { Metadata } from "next";

import { SupportDashboardView } from "@/components/dashboard/support-dashboard-view";

export const metadata: Metadata = {
  title: "Support Dashboard",
  description:
    "Monitor support tickets, assignees, and recent technical requests.",
};

export default function SupportDashboardPage() {
  return <SupportDashboardView />;
}
