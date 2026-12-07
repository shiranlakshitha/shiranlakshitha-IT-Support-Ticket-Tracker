import { requestApiJson } from "@/lib/api/http";
import type {
  EmployeeDashboardData,
  SupportDashboardData,
} from "@/types/ticket";

export function getSupportDashboardData(): Promise<SupportDashboardData> {
  return requestApiJson<SupportDashboardData>("/dashboard/support");
}

export function getEmployeeDashboardData(): Promise<EmployeeDashboardData> {
  return requestApiJson<EmployeeDashboardData>("/dashboard/employee");
}
