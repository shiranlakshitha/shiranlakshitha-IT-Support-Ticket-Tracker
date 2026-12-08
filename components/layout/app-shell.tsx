"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronsLeft,
  ChevronsRight,
  Headset,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Search,
  Settings,
  Ticket,
  User,
  X,
} from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchExact?: boolean;
}

const SUPPORT_NAV: NavItem[] = [
  { label: "Dashboard", href: "/support", icon: LayoutGrid, matchExact: true },
  { label: "Tickets", href: "/support/tickets", icon: Ticket },
  { label: "Settings", href: "/support/settings", icon: Settings },
];

const EMPLOYEE_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid, matchExact: true },
  { label: "My Tickets", href: "/tickets", icon: Ticket },
];

function getPageTitle(pathname: string): string {
  if (pathname === "/support" || pathname === "/dashboard") return "Dashboard";
  if (pathname === "/support/tickets") return "Tickets";
  if (pathname.startsWith("/support/tickets/")) return "Ticket Details";
  if (pathname.startsWith("/support/settings")) return "Settings";
  if (pathname === "/tickets") return "My Tickets";
  if (pathname.startsWith("/tickets/")) return "Ticket Details";
  if (pathname.startsWith("/profile")) return "Profile";
  return "Dashboard";
}

export function AppShellFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-medium text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" />
        <span>Checking session...</span>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [expanded, setExpanded] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [signingOut, setSigningOut] = React.useState(false);

  function handleQuickSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    const targetBase =
      user?.role === "support" ? "/support/tickets" : "/tickets";
    router.push(
      trimmed
        ? `${targetBase}?search=${encodeURIComponent(trimmed)}`
        : targetBase
    );
  }

  const isSupportRoute = pathname.startsWith("/support");

  React.useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "support" && isSupportRoute) {
      router.replace("/dashboard");
    }
  }, [isLoading, user, isSupportRoute, router]);

  if (isLoading || !user || (user.role !== "support" && isSupportRoute)) {
    return <AppShellFallback />;
  }

  const isSupport = user.role === "support";
  const navItems = isSupport ? SUPPORT_NAV : EMPLOYEE_NAV;
  const pageTitle = getPageTitle(pathname);

  const isActive = (item: NavItem) => {
    if (item.matchExact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  async function handleSignOut(onNavigate?: () => void) {
    setSigningOut(true);
    onNavigate?.();
    await logout();
  }

  const renderNavLinks = (showLabels: boolean, onNavigate?: () => void) => (
    <nav
      aria-label="Primary navigation"
      className="flex flex-1 flex-col items-center gap-3 px-2.5 py-5"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={!showLabels ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl transition-all",
              showLabels
                ? "w-full px-2.5 py-2 text-sm font-medium text-white hover:bg-white/10"
                : "justify-center",
              active && showLabels && "bg-white/15"
            )}
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl bg-rail-accent text-white transition-all",
                active
                  ? "ring-2 ring-white shadow-xs"
                  : "opacity-90 hover:opacity-100"
              )}
            >
              <Icon className="size-[18px]" />
            </span>
            {showLabels && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}

      <div className="mt-auto w-full pt-4 border-t border-white/15 flex flex-col items-center gap-2">
        <Link
          href="/profile"
          onClick={onNavigate}
          title={!showLabels ? "Profile" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl transition-colors",
            showLabels
              ? "w-full px-2.5 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
              : "justify-center",
            pathname.startsWith("/profile") && showLabels && "bg-white/15"
          )}
        >
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white",
              pathname.startsWith("/profile") && "ring-2 ring-white"
            )}
          >
            {isSupport ? (
              <Headset className="size-[18px]" />
            ) : (
              <User className="size-[18px]" />
            )}
          </span>
          {showLabels && <span className="truncate">Profile</span>}
        </Link>

        <button
          type="button"
          disabled={signingOut}
          onClick={() => void handleSignOut(onNavigate)}
          title={!showLabels ? "Sign Out" : undefined}
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-xl transition-colors disabled:opacity-60",
            showLabels
              ? "w-full px-2.5 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
              : "justify-center"
          )}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/85 hover:bg-white/15">
            <LogOut className="size-[18px]" />
          </span>
          {showLabels && (
            <span className="truncate">
              {signingOut ? "Signing out..." : "Sign Out"}
            </span>
          )}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Header Row matching Dashboard.jpg */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-border bg-card">
        <div className="flex h-16 items-center">
          {/* Top-left rail toggle square */}
          <div
            className={cn(
              "flex h-full shrink-0 items-center justify-center border-r border-border/60 transition-all duration-200",
              "w-14 md:w-16",
              expanded && "md:w-52 md:justify-between md:px-4"
            )}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="cursor-pointer text-foreground md:hidden"
            >
              <Menu className="size-5" />
            </Button>

            {expanded && (
              <span className="hidden text-sm font-semibold tracking-tight text-foreground md:inline">
                IT Support
              </span>
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
              onClick={() => setExpanded((prev) => !prev)}
              className="hidden cursor-pointer text-accent-foreground hover:bg-secondary md:inline-flex"
            >
              {expanded ? (
                <ChevronsLeft className="size-5" />
              ) : (
                <ChevronsRight className="size-5" />
              )}
            </Button>
          </div>

          {/* Page title & right utility controls */}
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <h1 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
                {pageTitle}
              </h1>
              <span className="hidden sm:inline-flex shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                {isSupport ? "Support Portal" : "Employee Portal"}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {searchOpen && (
                <form
                  onSubmit={handleQuickSearch}
                  className="hidden sm:flex items-center gap-1.5"
                >
                  <Input
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ticket # or title..."
                    className="h-9 w-56 rounded-full border-border bg-background px-4 text-xs"
                    aria-label="Search tickets"
                  />
                </form>
              )}

              <span className="hidden md:inline-block text-xs font-medium text-muted-foreground">
                {user.name}
              </span>

              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label="Toggle quick search"
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((prev) => !prev)}
                className="size-10 cursor-pointer rounded-full border-border bg-secondary/70 hover:bg-secondary dark:bg-card dark:hover:bg-muted"
              >
                <Search className="size-4 text-foreground" />
              </Button>

              <ThemeToggle />
            </div>
          </div>
        </div>

        {searchOpen && (
          <form
            onSubmit={handleQuickSearch}
            className="border-t border-border bg-card px-4 py-2.5 sm:hidden"
          >
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket # or title..."
              className="h-9 w-full rounded-full border-border bg-background px-4 text-xs"
              aria-label="Search tickets on mobile"
            />
          </form>
        )}
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Desktop Forest-Teal Sidebar Rail */}
        <aside
          className={cn(
            "hidden md:flex shrink-0 flex-col bg-rail text-rail-foreground transition-all duration-200",
            expanded ? "w-52" : "w-16"
          )}
        >
          {renderNavLinks(expanded)}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col overflow-y-auto bg-rail text-rail-foreground shadow-xl">
              <div className="flex h-16 items-center justify-between border-b border-white/15 px-4">
                <span className="text-sm font-semibold text-white">
                  IT Support Desk
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileOpen(false)}
                  className="cursor-pointer text-white hover:bg-white/10"
                >
                  <X className="size-5" />
                </Button>
              </div>
              {renderNavLinks(true, () => setMobileOpen(false))}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
