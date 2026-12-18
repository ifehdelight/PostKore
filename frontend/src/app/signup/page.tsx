import type { Metadata } from "next";
import { AuthPlaceholder } from "@/components/auth-placeholder";

export const metadata: Metadata = {
  title: "Sign up — PostKore",
};

export default function SignupPage() {
  return <AuthPlaceholder title="Sign up" />;
}
