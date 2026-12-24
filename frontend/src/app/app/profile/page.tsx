import type { Metadata } from "next";
import { ProfileWorkspace } from "@/components/profile-workspace";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const user = await getCurrentUser();

  return (
    <ProfileWorkspace
      username={user?.username ?? null}
      email={user?.email ?? null}
    />
  );
}
