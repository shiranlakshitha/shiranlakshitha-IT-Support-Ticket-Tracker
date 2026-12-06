"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useAuth } from "@/components/auth/auth-provider";
import { PasswordInput } from "@/components/auth/password-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, registerUser } from "@/lib/api/auth";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export function RegisterForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);

    try {
      const { user } = await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setUser(user);
      toast.success(`Welcome, ${user.name}! Your employee account is ready.`);
      router.replace("/dashboard");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Something went wrong while creating your account. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <Card className="gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
      <CardHeader className="gap-1.5 px-6 pt-6 pb-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <UserPlus className="size-4" />
          </span>
          <div>
            <CardTitle className="text-lg font-semibold tracking-tight text-foreground">
              Create Account
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Register to submit and track IT support tickets
            </CardDescription>
          </div>
        </div>
        <CardAction>
          <span className="inline-flex rounded-full bg-[var(--status-open-bg)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--status-open-fg)]">
            Employee
          </span>
        </CardAction>
      </CardHeader>

      <CardContent className="px-6 pb-6 sm:px-8">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          {serverError && (
            <Alert variant="destructive" className="rounded-xl">
              <AlertCircle className="size-4" />
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label
              htmlFor="register-name"
              className="text-sm font-semibold text-foreground"
            >
              Name
            </Label>
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Brent Rodriguez"
              className="h-11 rounded-xl border-border bg-card px-4 text-sm dark:bg-card"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="register-email"
              className="text-sm font-semibold text-foreground"
            >
              Email
            </Label>
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="brodrigues@company.com"
              className="h-11 rounded-xl border-border bg-card px-4 text-sm dark:bg-card"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs font-medium text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="register-password"
              className="text-sm font-semibold text-foreground"
            >
              Password
            </Label>
            <PasswordInput
              id="register-password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="register-confirm-password"
              className="text-sm font-semibold text-foreground"
            >
              Confirm Password
            </Label>
            <PasswordInput
              id="register-confirm-password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="text-xs font-medium text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            New registrations create an employee account. Support staff accounts
            are provisioned internally.
          </p>

          <div className="pt-1">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full cursor-pointer rounded-full text-sm font-medium shadow-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Submit"
              )}
            </Button>
          </div>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border bg-card px-6 py-4 text-sm text-muted-foreground sm:px-8">
        <span>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-accent-foreground underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </span>
      </CardFooter>
    </Card>
  );
}
