import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { MotionProvider } from "@/components/motion-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "PostKore",
  description: "AI-powered social media management.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121118" },
  ],
};

const themeInitScript = `try{var t=localStorage.getItem("postkore-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <MotionProvider>
          <header className="border-b border-border bg-background">
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
              <Link
                href="/"
                className="flex items-center gap-2 text-lg font-semibold tracking-tight"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-lg bg-primary font-semibold text-primary-foreground"
                >
                  P
                </span>
                PostKore
              </Link>
              <ThemeToggle />
            </div>
          </header>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
