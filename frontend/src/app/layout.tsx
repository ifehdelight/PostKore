import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";
import { AuthHeader } from "@/components/auth-header";
import { MotionProvider } from "@/components/motion-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PostKore, social media in your voice",
    template: "%s, PostKore",
  },
  description:
    "Plan, create, and publish social content with AI assistance and your approval at every step.",
  icons: {
    icon: "/brand/app-icons/icon-192.png",
    shortcut: "/brand/app-icons/icon-192.png",
    apple: "/brand/app-icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbfaf8",
};

// Light mode is the default with no system-preference following; a stored
// explicit choice is applied before first paint to avoid a theme flash.
const themeInitScript = `try{var t=localStorage.getItem("postkore-theme");if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`;

const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
];

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  const pathname = (await headers()).get("x-pathname") ?? "";
  const isAuthRoute =
    AUTH_ROUTES.includes(pathname) || pathname.startsWith("/onboarding/");
  // The authenticated app (docs/03 route map, /app/*) renders its own shell
  // from app/app/layout.tsx, so the marketing header and footer step aside.
  const isAppRoute = pathname.startsWith("/app");
  const authSwitch =
    pathname === "/signup"
      ? { label: "Log in", href: "/login" }
      : pathname === "/login"
        ? { label: "Sign up", href: "/signup" }
        : { label: "Back to site", href: "/" };
  const searchParams = new URLSearchParams(
    ((await headers()).get("x-search") ?? "").replace(/^\?/, ""),
  );
  const switchPlan = validatePlan(searchParams.get("plan"));
  const switchNext = validateNextPath(searchParams.get("next"));
  const switchQuery = new URLSearchParams();
  if (switchPlan) switchQuery.set("plan", switchPlan);
  if (switchNext) switchQuery.set("next", switchNext);
  const switchQueryString = switchQuery.toString();
  const switchHref = switchQueryString
    ? `${authSwitch.href}?${switchQueryString}`
    : authSwitch.href;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only fixed top-3 left-3 z-[100] rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only"
          >
            Skip to content
          </a>
          {isAppRoute ? null : isAuthRoute ? (
            <AuthHeader switchLabel={authSwitch.label} switchHref={switchHref} />
          ) : (
            <SiteHeader
              user={user ? { username: user.username, email: user.email } : null}
            />
          )}
          {children}
          {!isAuthRoute && !isAppRoute && <SiteFooter />}
        </MotionProvider>
      </body>
    </html>
  );
}
