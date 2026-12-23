import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Dashboard",
};

// Legacy post-login target. The authenticated homepage now lives at
// /app/home (docs/03 route map); /dashboard stays as a signed-in redirect
// shim so existing login, signup and header links keep working.
export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }
  if (!user.username) {
    redirect("/onboarding/username");
  }
  redirect("/app/home");
}
