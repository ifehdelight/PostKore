import type { Metadata, Viewport } from "next";
import { MotionProvider } from "@/components/motion-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "PostKore",
  description: "AI-powered social media management.",
  icons: {
    icon: "/brand/app-icons/icon-192.png",
    shortcut: "/brand/app-icons/icon-192.png",
    apple: "/brand/app-icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121118" },
  ],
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
          <SiteHeader />
          {children}
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
