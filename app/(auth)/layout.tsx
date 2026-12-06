import Link from "next/link";
import { Headset, LayoutGrid, Ticket, Users } from "lucide-react";

import { GuestGuard } from "@/components/auth/guest-guard";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr]">
      {/* Left signature forest-teal brand panel matching reference rail */}
      <aside className="hidden lg:flex flex-col justify-between bg-rail p-8 text-rail-foreground xl:p-10">
        <div className="space-y-8">
          <Link href="/login" className="inline-flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-rail-accent text-white shadow-xs">
              <Headset className="size-5" />
            </span>
            <div className="leading-tight">
              <div className="text-base font-semibold tracking-tight">
                IT Support Desk
              </div>
              <div className="text-xs text-white/75">
                Ticket Management Portal
              </div>
            </div>
          </Link>

          <div className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight text-white xl:text-[26px]">
              Clear ticket triage from submission to resolution.
            </h1>
            <p className="text-sm leading-relaxed text-white/80">
              Submit technical requests, track live ticket progress, and
              collaborate with IT support assignees in one clean workspace.
            </p>
          </div>

          {/* Mini card inspired by Tickets.png & Dashboard.jpg */}
          <div className="rounded-2xl border border-white/10 bg-card p-5 text-card-foreground shadow-sm">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-border">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <Ticket className="size-4" />
                </span>
                <span className="truncate text-sm font-semibold">
                  Password Not Working
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--status-open-bg)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--status-open-fg)]">
                Open
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-4 text-xs">
              <div>
                <div className="text-muted-foreground">Assignee</div>
                <div className="mt-0.5 font-semibold text-foreground">
                  Deanna Jones
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Ticket ID</div>
                <div className="mt-0.5 font-semibold text-foreground">
                  #1234
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Priority</div>
                <div className="mt-0.5 font-semibold text-foreground">High</div>
              </div>
              <div>
                <div className="text-muted-foreground">Category</div>
                <div className="mt-0.5 font-semibold text-foreground">
                  Account Access
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle icon strip echoing reference sidebar modules */}
        <div className="flex items-center justify-between border-t border-white/15 pt-5 text-xs text-white/75">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/12">
              <LayoutGrid className="size-3.5" />
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/12">
              <Ticket className="size-3.5" />
            </span>
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/12">
              <Users className="size-3.5" />
            </span>
          </div>
          <span>Employee &amp; Support Portal</span>
        </div>
      </aside>

      {/* Right clean content canvas */}
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-8 lg:border-b-0 lg:bg-transparent">
          <Link
            href="/login"
            className="flex items-center gap-2.5 lg:invisible"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
              <Headset className="size-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">
              IT Support Desk
            </span>
          </Link>

          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
          <div className="w-full max-w-[440px]">
            <GuestGuard>{children}</GuestGuard>
          </div>
        </main>
      </div>
    </div>
  );
}
