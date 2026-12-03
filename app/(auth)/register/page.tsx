import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register an employee account for the IT Support Desk.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
