import { redirect } from "next/navigation";
import { DashboardRedirect } from "@/components/dashboard-redirect";
import { getCurrentUser } from "@/lib/auth";
import { AUTH_BACKEND } from "@/lib/integration-flags";

export const metadata = {
  title: "Dashboard",
};

// Legacy post-login target. The authenticated homepage now lives at
// /app/home (docs/03 route map); /dashboard stays as a signed-in redirect
// shim so existing login, signup and header links keep working.
export default async function DashboardPage() {
  if (AUTH_BACKEND === "supabase") {
    return <DashboardRedirect />;
  }
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }
  if (!user.username) {
    redirect("/onboarding/username");
  }
  redirect("/app/home");
}
