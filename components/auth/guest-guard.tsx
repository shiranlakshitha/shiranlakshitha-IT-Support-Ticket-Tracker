"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  React.useEffect(() => {
    if (!isLoading && user) {
      router.replace(user.role === "support" ? "/support" : "/dashboard");
    }
  }, [isLoading, user, router]);

  if (isLoading || user) {
    return (
      <>
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-border bg-card p-8">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
        <div className="hidden" aria-hidden="true">
          {children}
        </div>
      </>
    );
  }

  return <>{children}</>;
}
