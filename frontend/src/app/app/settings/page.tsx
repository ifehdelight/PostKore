import type { Metadata } from "next";
import {
  AppBulletList,
  AppEmptyState,
  AppPageShell,
} from "@/components/app-placeholder";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <AppPageShell
      title="Settings"
      intro="Account level controls. Settings is separate from Profile, which holds your identity, Persona and connected accounts."
    >
      <AppEmptyState
        heading="Settings arrive with the account build"
        body="These groups are planned from the frontend specification. Nothing here changes your account yet."
      />
      <AppBulletList
        items={[
          "Account and security, including password changes.",
          "Sessions and devices.",
          "Notifications and appearance, including theme.",
          "Privacy and learning consent, kept separate for personal and collective learning.",
          "Subscription and usage.",
          "Data export and account deletion.",
        ]}
      />
    </AppPageShell>
  );
}
