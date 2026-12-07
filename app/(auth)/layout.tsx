import Link from "next/link";
import {
  BarChart3,
  Headset,
  ListChecks,
  MessageSquareText,
  Ticket,
  UserCheck,
} from "lucide-react";

import { GuestGuard } from "@/components/auth/guest-guard";
import { ThemeToggle } from "@/components/theme-toggle";

const AUTH_FEATURES = [
  { label: "Ticket Submission & Tracking", icon: Ticket },
  { label: "Priority & Status Triage", icon: ListChecks },
  { label: "Support Team Assignment", icon: UserCheck },
  { label: "Live Comment Threads", icon: MessageSquareText },
  { label: "Dashboard & Resolution Insights", icon: BarChart3 },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr]">
      {/* Left signature forest-teal brand panel */}
      <aside className="relative hidden overflow-hidden bg-rail p-8 text-rail-foreground lg:flex lg:flex-col lg:justify-between xl:p-10">
        {/* Subtle decorative corner ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none -right-14 -bottom-14 absolute size-52 rounded-full border border-white/10"
        />

        <div className="relative z-10 flex flex-1 flex-col justify-center space-y-9">
          {/* Centered brand lockup + pill subtitle */}
          <div className="flex flex-col items-center text-center space-y-3.5">
            <Link href="/login" className="inline-flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-rail-accent text-white shadow-sm">
                <Headset className="size-6" />
              </span>
              <span className="text-2xl font-bold tracking-tight text-white">
                IT Support Desk
              </span>
            </Link>

            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/8 px-4 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-white/85">
              Ticket Management System
            </span>
          </div>

          {/* Centered headline & description */}
          <div className="space-y-3 text-center">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white">
              Manage your tickets,
              <br />
              not email threads.
            </h1>
            <p className="mx-auto max-w-[34ch] text-sm leading-relaxed text-white/78">
              Submitting and resolving technical requests should be fast and
              transparent—not lost in scattered chats and manual follow-ups.
            </p>
          </div>

          {/* Feature list with circular icon badges */}
          <ul className="mx-auto w-full max-w-[310px] space-y-3.5">
            {AUTH_FEATURES.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/8 text-rail-accent">
                  <Icon className="size-4 text-white" />
                </span>
                <span className="text-sm font-medium text-white/95">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Minimal footer */}
        <div className="relative z-10 flex items-center justify-center pt-6 text-[11px] font-medium uppercase tracking-[0.18em] text-white/55">
          Employee &amp; Support Portal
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
