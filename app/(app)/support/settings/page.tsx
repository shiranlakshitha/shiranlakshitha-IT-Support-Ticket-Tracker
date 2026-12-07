import type { Metadata } from "next";

import { SupportSettingsView } from "@/components/support/support-settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage multipurpose tag types and lookup tags.",
};

export default function SupportSettingsPage() {
  return <SupportSettingsView />;
}
