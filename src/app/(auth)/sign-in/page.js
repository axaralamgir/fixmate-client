import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata = {
  title: "Sign in",
  description: "Sign in to your FixMate account to manage your repairs.",
};

export default function SignInPage() {
  return <SignInForm />;
}
