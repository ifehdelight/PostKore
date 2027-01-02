import { DashboardRedirect } from "@/components/dashboard-redirect";

export const metadata = {
  title: "Dashboard",
};

// Legacy post-login target. The authenticated homepage now lives at
// /app/home (docs/03 route map); /dashboard stays as a redirect shim so
// existing login, signup and header links keep working.
export default function DashboardPage() {
  return <DashboardRedirect />;
}
