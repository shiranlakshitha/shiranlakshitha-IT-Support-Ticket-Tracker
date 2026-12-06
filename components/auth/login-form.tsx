"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Headset, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useAuth } from "@/components/auth/auth-provider";
import { PasswordInput } from "@/components/auth/password-input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, loginUser } from "@/lib/api/auth";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export function LoginForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(null);

    try {
      const { user } = await loginUser(values);
      setUser(user);
      toast.success(`Welcome back, ${user.name}`);
      router.replace(user.role === "support" ? "/support" : "/dashboard");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Something went wrong while signing in. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <Card className="gap-0 rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
      <CardHeader className="gap-2 px-6 pt-6 pb-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <Headset className="size-4" />
          </span>
          <div>
            <CardTitle className="text-lg font-semibold tracking-tight text-foreground">
              Sign In
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Access your IT support tickets and updates
            </CardDescription>
          </div>
        </div>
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
              htmlFor="login-email"
              className="text-sm font-semibold text-foreground"
            >
              Email
            </Label>
            <Input
              id="login-email"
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
              htmlFor="login-password"
              className="text-sm font-semibold text-foreground"
            >
              Password
            </Label>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="pt-1">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full cursor-pointer rounded-full text-sm font-medium shadow-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </div>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border bg-card px-6 py-4 text-sm text-muted-foreground sm:px-8">
        <span>
          New employee?{" "}
          <Link
            href="/register"
            className="font-semibold text-accent-foreground underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </span>
      </CardFooter>
    </Card>
  );
}
