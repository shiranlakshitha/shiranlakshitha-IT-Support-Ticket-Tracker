import Link from "next/link";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface DashboardKpiCardProps {
  icon: React.ReactNode;
  kpiLabel: string;
  kpiValue: number | string;
  kpiFooter?: React.ReactNode;
  sectionTitle: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  onLoadMore?: () => void;
  hasMore?: boolean;
  children: React.ReactNode;
}

export function DashboardKpiCard({
  icon,
  kpiLabel,
  kpiValue,
  kpiFooter,
  sectionTitle,
  viewAllHref,
  viewAllLabel = "View All",
  onLoadMore,
  hasMore,
  children,
}: DashboardKpiCardProps) {
  return (
    <Card className="flex min-w-0 flex-col gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
      {/* KPI Header */}
      <div className="p-5 pb-4 sm:p-6 sm:pb-5">
        <div className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground sm:size-14">
            {icon}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-muted-foreground">
              {kpiLabel}
            </div>
            <div className="mt-0.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {kpiValue}
            </div>
          </div>
        </div>
        {kpiFooter && <div className="mt-4">{kpiFooter}</div>}
      </div>

      {/* List Section */}
      <div className="flex flex-1 flex-col border-t border-border p-5 pt-4 sm:p-6 sm:pt-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {sectionTitle}
          </h2>
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="text-xs font-semibold text-accent-foreground underline-offset-4 hover:underline"
            >
              {viewAllLabel}
            </Link>
          )}
        </div>

        <div className="flex-1 space-y-3">{children}</div>

        {hasMore && onLoadMore && (
          <div className="mt-5 flex justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={onLoadMore}
              className="h-9 cursor-pointer rounded-full border-border px-6 text-xs font-medium shadow-none"
            >
              Load More
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
