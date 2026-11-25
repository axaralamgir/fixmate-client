import { SignInForm } from "@/components/auth/sign-in-form";
import { safeReturnPath } from "@/lib/redirect";

export const metadata = {
  title: "Sign in",
  description: "Sign in to your FixMate account to manage your repairs.",
};
export const instant = false;

export default async function SignInPage({ searchParams }) {
  const { redirectTo } = await searchParams;

  return <SignInForm redirectTo={safeReturnPath(redirectTo)} />;
}
