"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, User, Wrench } from "lucide-react";
import { toast } from "sonner";

import AuthField from "@/components/auth/auth-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { ROLE_DASHBOARD } from "@/lib/constants";
import { passwordChecks, validateSignUp } from "@/lib/validation";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = [
  {
    value: "customer",
    label: "Customer",
    description: "Book repairs for my devices",
    icon: User,
  },
  {
    value: "technician",
    label: "Technician",
    description: "Offer repair services",
    icon: Wrench,
  },
];

const PASSWORD_RULES = [
  { key: "length", label: "At least 6 characters" },
  { key: "uppercase", label: "One uppercase letter" },
  { key: "lowercase", label: "One lowercase letter" },
];

const initialForm = { name: "", email: "", password: "", role: "customer" };

export function SignUpForm() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (session?.user) {
      router.replace(ROLE_DASHBOARD[session.user.role] ?? "/dashboard");
    }
  }, [session, router]);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const checks = passwordChecks(form.password);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateSignUp(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    const { error } = await authClient.signUp.email({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role: form.role,
    });
    setSubmitting(false);

    if (error) {
      toast.error(error.message || "Could not create your account.");
      setErrors({ form: error.message || "Could not create your account." });
      return;
    }

    toast.success("Account created. Welcome to FixMate!");
    // Go straight to the role dashboard the server created for this account.
    // Public signup can only produce customer or technician accounts.
    router.replace(ROLE_DASHBOARD[form.role] ?? "/dashboard");
  };

  return (
    <div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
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

        <fieldset>
          <legend className="mb-2 text-sm font-medium">I want to join as</legend>
          <div role="radiogroup" aria-label="Account type" className="grid gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map(({ value, label, description, icon: Icon }) => {
              const selected = form.role === value;
              return (
                <label
                  key={value}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                    selected
                      ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                      : "border-border hover:bg-accent/60",
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={value}
                    checked={selected}
                    onChange={() => setForm((current) => ({ ...current, role: value }))}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      selected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{label}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                      {description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <AuthField
          id="name"
          label="Full name"
          placeholder="Your name"
          autoComplete="name"
          value={form.name}
          onChange={update("name")}
          error={errors.name}
          className="h-10"
        />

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
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={update("password")}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "password-error" : "password-rules"}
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

          {form.password ? (
            <ul id="password-rules" className="grid gap-1 pt-1 text-xs">
              {PASSWORD_RULES.map((rule) => (
                <li
                  key={rule.key}
                  className={cn(
                    "flex items-center gap-1.5",
                    checks[rule.key] ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      checks[rule.key] ? "bg-emerald-500" : "bg-muted-foreground/40",
                    )}
                  />
                  {rule.label}
                </li>
              ))}
            </ul>
          ) : (
            <p id="password-rules" className="text-xs text-muted-foreground">
              At least 6 characters, with an uppercase and a lowercase letter.
            </p>
          )}
        </div>

        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          {submitting ? <Loader2 className="animate-spin" /> : null}
          {submitting ? "Creating account..." : "Create account"}
        </Button>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          By creating an account you agree to FixMate&apos;s service terms. Admin accounts are
          created separately and cannot be self-registered.
        </p>
      </form>
    </div>
  );
}
