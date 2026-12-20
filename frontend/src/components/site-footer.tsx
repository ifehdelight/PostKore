import Image from "next/image";
import Link from "next/link";

const footerLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Pricing", href: "#pricing" },
  { label: "Platforms", href: "#platforms" },
  { label: "FAQ", href: "#faq" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="block size-10 shrink-0 overflow-hidden rounded-[24%] shadow-sm"
              >
                <Image
                  src="/brand/app-icons/icon-192.png"
                  alt=""
                  width={40}
                  height={40}
                  className="size-full object-cover"
                />
              </span>
              <span className="text-xl font-bold tracking-tight">PostKore</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
              A considered space to plan, create, and publish — with you in
              control of every post.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="text-[15px] font-medium text-primary transition-colors hover:text-primary/80"
            >
              Sign up
            </Link>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} PostKore. All rights reserved.</p>
          <p>Nothing publishes without your approval.</p>
        </div>
      </div>
    </footer>
  );
}
