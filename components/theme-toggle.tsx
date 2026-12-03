"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-lg"
      aria-label="Toggle color theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="size-10 cursor-pointer rounded-full border-border bg-secondary/70 hover:bg-secondary dark:border-border dark:bg-card dark:hover:bg-muted"
    >
      <Sun className="hidden size-4 text-amber-400 dark:block" />
      <Moon className="block size-4 text-foreground dark:hidden" />
    </Button>
  );
}
