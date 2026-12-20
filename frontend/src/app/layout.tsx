import type { Metadata, Viewport } from "next";
import { MotionProvider } from "@/components/motion-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PostKore — social media, in your voice",
    template: "%s — PostKore",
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

// Light mode is the default; dark mode only when the user has chosen it.
const themeInitScript = `try{var t=localStorage.getItem("postkore-theme");if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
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
          <SiteHeader />
          {children}
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
