import type { Metadata } from "next";
import { SettingsWorkspace } from "@/components/settings-workspace";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const user = await getCurrentUser();

  return (
    <SettingsWorkspace
      username={user?.username ?? null}
      email={user?.email ?? null}
    />
  );
}
