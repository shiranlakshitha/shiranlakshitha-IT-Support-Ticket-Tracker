"use client";

import * as React from "react";

import { getTicketCategories, TICKET_CATEGORIES } from "@/lib/api/tickets";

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
