import type { Metadata } from "next";

import { ProfileView } from "@/components/profile/profile-view";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "View your authenticated account information, role access, and theme preferences.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
