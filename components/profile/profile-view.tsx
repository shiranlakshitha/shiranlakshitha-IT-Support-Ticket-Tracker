"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Headset,
  Laptop,
  LayoutGrid,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Ticket,
  User,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getCurrentUser,
  getSampleCurrentUser,
  logoutUser,
  type AuthUser,
} from "@/lib/api/auth";
import { cn } from "@/lib/utils";

const SHORT_DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const subscribeNoop = () => () => {};

export function ProfileView() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [user, setUser] = React.useState<AuthUser>(() =>
    getSampleCurrentUser()
  );
  const [isDemoData, setIsDemoData] = React.useState(true);
  const [signingOut, setSigningOut] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    getCurrentUser().then((result) => {
      if (!active) return;
      setUser(result.user);
      setIsDemoData(result.isDemoData);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    await logoutUser();
    toast.success("Signed out");
    router.push("/login");
  }

  const isSupport = user.role === "support";
  const dashboardHref = isSupport ? "/support" : "/dashboard";
  const ticketsHref = isSupport ? "/support/tickets" : "/tickets";

  const permissions = isSupport
    ? [
        "View and search all employee tickets",
        "Assign tickets to IT support staff",
        "Update ticket status and priority",
        "Add progress updates and staff comments",
      ]
    : [
        "Create and edit your own support tickets",
        "Track ticket status and support assignments",
        "Search and filter your submitted requests",
        "Add comments to your own tickets",
      ];

  return (
    <div className="mx-auto w-full max-w-4xl p-4 sm:p-6 lg:p-8">
      {isDemoData && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
          <span>
            Showing sample user profile while the Express API is offline.
          </span>
          <span className="rounded-full bg-secondary px-2.5 py-0.5 font-semibold text-secondary-foreground">
            Preview
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Primary Profile Card */}
        <Card className="flex flex-col gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
          <div className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div className="flex items-center gap-4 min-w-0">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary text-base font-bold text-secondary-foreground">
                {getInitials(user.name) || <User className="size-6" />}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">
                  {user.name}
                </h2>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-open-bg)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--status-open-fg)]">
              {isSupport ? (
                <Headset className="size-3.5" />
              ) : (
                <User className="size-3.5" />
              )}
              {isSupport ? "Support Staff" : "Employee"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-border p-6 sm:grid-cols-2">
            <div>
              <div className="text-xs font-medium text-muted-foreground">
                Full Name
              </div>
              <div className="mt-0.5 text-sm font-semibold text-foreground">
                {user.name}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-muted-foreground">
                Email Address
              </div>
              <div className="mt-0.5 truncate text-sm font-semibold text-foreground">
                {user.email}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-muted-foreground">
                Account Role
              </div>
              <div className="mt-0.5 text-sm font-semibold text-foreground">
                {isSupport ? "IT Support Staff" : "Employee"}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-muted-foreground">
                Account ID
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                {user.id}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-muted-foreground">
                Member Since
              </div>
              <div className="mt-0.5 text-sm font-semibold text-foreground">
                {user.createdAt
                  ? SHORT_DATE.format(new Date(user.createdAt))
                  : "—"}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-muted-foreground">
                Last Updated
              </div>
              <div className="mt-0.5 text-sm font-semibold text-foreground">
                {user.updatedAt
                  ? SHORT_DATE.format(new Date(user.updatedAt))
                  : "—"}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                render={<Link href={dashboardHref} />}
                nativeButton={false}
                variant="outline"
                className="h-9 rounded-full border-border px-4 text-xs font-medium shadow-none"
              >
                <LayoutGrid className="size-3.5" />
                Dashboard
              </Button>
              <Button
                render={<Link href={ticketsHref} />}
                nativeButton={false}
                variant="outline"
                className="h-9 rounded-full border-border px-4 text-xs font-medium shadow-none"
              >
                <Ticket className="size-3.5" />
                {isSupport ? "All Tickets" : "My Tickets"}
              </Button>
            </div>

            <Button
              type="button"
              variant="destructive"
              disabled={signingOut}
              onClick={handleSignOut}
              className="h-9 cursor-pointer rounded-full px-4 text-xs font-medium shadow-none"
            >
              <LogOut className="size-3.5" />
              {signingOut ? "Signing out..." : "Sign Out"}
            </Button>
          </div>
        </Card>

        {/* Right Column: Permissions & Appearance */}
        <div className="space-y-6">
          <Card className="gap-4 rounded-2xl border border-border bg-card p-6 shadow-none ring-0">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Role Access
                </h2>
                <p className="text-xs text-muted-foreground">
                  Permissions enabled for your account
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 text-xs text-foreground/90">
              {permissions.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="gap-4 rounded-2xl border border-border bg-card p-6 shadow-none ring-0">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Appearance
              </h2>
              <p className="text-xs text-muted-foreground">
                Choose your preferred portal theme
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
                { value: "system", label: "System", icon: Laptop },
              ].map((option) => {
                const Icon = option.icon;
                const active = mounted && theme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTheme(option.value)}
                    className={cn(
                      "flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-secondary text-secondary-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
