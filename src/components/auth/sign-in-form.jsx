"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

import AuthField from "@/components/auth/auth-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { ROLE_DASHBOARD } from "@/lib/constants";
import { validateSignIn } from "@/lib/validation";

const initialForm = { email: "", password: "" };

const roleDashboard = (user) => ROLE_DASHBOARD[user?.role] ?? "/dashboard";

export function SignInForm({ redirectTo }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const destination = redirectTo || null;
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (session?.user) {
      router.replace(destination ?? roleDashboard(session.user));
    }
  }, [session, router, destination]);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateSignIn(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    const { data, error } = await authClient.signIn.email({
      email: form.email.trim(),
      password: form.password,
      rememberMe: true,
    });
    setSubmitting(false);

    if (error) {
      const message =
        error.status === 401 || error.status === 403
          ? "Incorrect email or password."
          : error.message || "Could not sign you in.";
      toast.error(message);
      setErrors({ form: message });
      return;
    }

    toast.success("Signed in successfully.");
    router.replace(destination ?? roleDashboard(data?.user));
  };

  return (
    <div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          New to FixMate?{" "}
          <Link
            href="/sign-up"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        {errors.form ? (
          <div
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
          >
            {errors.form}
          </div>
        ) : null}

        <AuthField
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={update("email")}
          error={errors.email}
          className="h-10"
        />

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              value={form.password}
              onChange={update("password")}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="h-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password ? (
            <p id="password-error" className="text-xs font-medium text-destructive">
              {errors.password}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          {submitting ? <Loader2 className="animate-spin" /> : null}
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
        Your session stays active for 7 days, even after a page reload.
      </p>
    </div>
  );
}
