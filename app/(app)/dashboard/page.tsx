import type { Metadata } from "next";

import { EmployeeDashboardView } from "@/components/dashboard/employee-dashboard-view";

export const metadata: Metadata = {
  title: "Employee Dashboard",
  description:
    "View your submitted IT support tickets, status updates, and priority summary.",
};

export default function EmployeeDashboardPage() {
  return <EmployeeDashboardView />;
}
