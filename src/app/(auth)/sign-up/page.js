import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata = {
  title: "Create an account",
  description: "Join FixMate as a customer or technician.",
};

export default function SignUpPage() {
  return <SignUpForm />;
}
