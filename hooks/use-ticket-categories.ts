"use client";

import * as React from "react";

import {
  getTicketCategories,
  getTicketPriorities,
  getTicketStatuses,
  TICKET_CATEGORIES,
  type TagOption,
} from "@/lib/api/tickets";

const FALLBACK_PRIORITIES: TagOption[] = [
  { code: "low", label: "Low" },
  { code: "medium", label: "Medium" },
  { code: "high", label: "High" },
];

const FALLBACK_STATUSES: TagOption[] = [
  { code: "open", label: "Open" },
  { code: "in_progress", label: "In Progress" },
  { code: "resolved", label: "Resolved" },
];

export function useTicketCategories() {
  const [categories, setCategories] =
    React.useState<string[]>(TICKET_CATEGORIES);

  React.useEffect(() => {
    let active = true;
    getTicketCategories().then((loaded) => {
      if (active) setCategories(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return categories;
}

export function useTicketPriorities() {
  const [priorities, setPriorities] =
    React.useState<TagOption[]>(FALLBACK_PRIORITIES);

  React.useEffect(() => {
    let active = true;
    getTicketPriorities().then((loaded) => {
      if (active) setPriorities(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return priorities;
}

export function useTicketStatuses() {
  const [statuses, setStatuses] =
    React.useState<TagOption[]>(FALLBACK_STATUSES);

  React.useEffect(() => {
    let active = true;
    getTicketStatuses().then((loaded) => {
      if (active) setStatuses(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return statuses;
}
