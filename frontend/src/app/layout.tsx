import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { validateNextPath, validatePlan } from "@/lib/auth-validation";
import { MotionProvider } from "@/components/motion-provider";
import { SiteChrome } from "@/components/site-chrome";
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

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  const pathname = (await headers()).get("x-pathname") ?? "";
  const authSwitchHref =
    pathname === "/signup"
      ? "/login"
      : pathname === "/login"
        ? "/signup"
        : "/";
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
    ? `${authSwitchHref}?${switchQueryString}`
    : authSwitchHref;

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
          <SiteChrome
            initialPathname={pathname}
            initialSwitchHref={switchHref}
            user={user ? { username: user.username, email: user.email } : null}
          >
            {children}
          </SiteChrome>
        </MotionProvider>
      </body>
    </html>
  );
}
