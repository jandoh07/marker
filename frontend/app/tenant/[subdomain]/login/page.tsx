"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Institution, loginSchema, type LoginInput } from "@marker/shared";

import { useAuth } from "@/context/auth-context";
import { api } from "@/lib/axios";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { AuthUser } from "@/lib/auth-session";

const inputClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginInput) {
    setSubmitting(true);
    setServerError(null);

    try {
      const { data } = await api.post<{
        message: string;
        user: AuthUser;
        accessToken: string;
        institution: Institution;
      }>("/auth/login", values);

      setSession({
        accessToken: data.accessToken,
        user: data.user,
        institution: data.institution,
      });

      let redirectTo = searchParams.get("redirect");
      if (!redirectTo || redirectTo === "/") {
        redirectTo =
          data.user.role === "ADMIN" ? "/academic-terms" : "/courses";
      }

      router.push(redirectTo);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden animated-gradient px-6 py-10">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-size-[34px_34px]" />

      <Card className="relative z-10 w-full max-w-md border border-border/60 bg-background/75 text-foreground shadow-primary/30 shadow-2xl backdrop-blur-2xl pb-5">
        <CardHeader className="">
          <CardTitle className="font-display text-2xl md:text-3xl font-semibold ">
            Welcome back
          </CardTitle>
          <CardDescription className="text-sm text-foreground/60">
            Sign in to continue to your school dashboard.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <Field data-invalid={Boolean(errors.identifier)}>
              <FieldContent>
                <FieldLabel htmlFor="identifier">Email or ID</FieldLabel>
                <Input
                  id="identifier"
                  autoComplete="username"
                  placeholder="admin@school.edu"
                  aria-invalid={Boolean(errors.identifier)}
                  className={inputClass}
                  {...register("identifier")}
                />
                <FieldError errors={[errors.identifier]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(errors.password)}>
              <FieldContent>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Your password"
                  aria-invalid={Boolean(errors.password)}
                  className={inputClass}
                  {...register("password")}
                />
                <FieldError errors={[errors.password]} />
              </FieldContent>
            </Field>

            {serverError && (
              <p className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
