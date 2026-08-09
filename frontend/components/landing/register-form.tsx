"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegisterInput, registerSchema } from "@marker/shared";
import { api } from "@/lib/axios";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const inputClass =
  "w-full rounded-lg border border-border bg-white px-4 py-2.5 placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10";

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && !error && (
        <span className="mt-1 block font-mono text-xs text-muted-foreground">
          {hint}
        </span>
      )}
      {error && (
        <span className="mt-1 block text-xs text-destructive">{error}</span>
      )}
    </label>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [subdomainTouched, setSubdomainTouched] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const institutionName = useWatch({
    control,
    name: "institutionName",
  });

  const subdomain = useWatch({
    control,
    name: "subdomain",
  });

  const institutionNameField = register("institutionName");
  const subdomainField = register("subdomain");

  function buildTenantDashboardUrl(subdomain: string) {
    const url = new URL(window.location.href);
    url.host = `${subdomain}.${url.host}`;
    url.pathname = "/dashboard";
    url.search = "";
    url.hash = "";
    return url.toString();
  }

  function handleInstitutionNameChange(value: string) {
    setValue("institutionName", value, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    if (!subdomainTouched) {
      setValue("subdomain", slugify(value), {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    }
  }

  async function onSubmit(values: RegisterInput) {
    setSubmitting(true);
    setServerError(null);
    try {
      await api.post("/auth/register", values);
      router.push(buildTenantDashboardUrl(values.subdomain));
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="register" className="px-6 py-16">
      <div className="mx-auto max-w-lg">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">
          Register your institution
        </h2>
        <p className="mt-2 text-muted-foreground">
          This creates your school&apos;s admin account and reserves its
          subdomain.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-5"
          noValidate
        >
          <Field
            label="Institution name"
            error={errors.institutionName?.message}
          >
            <input
              {...institutionNameField}
              onChange={(e) => {
                institutionNameField.onChange(e);
                handleInstitutionNameChange(e.target.value);
              }}
              placeholder="Northwind Academy"
              className={inputClass}
            />
          </Field>

          <Field
            label="Subdomain"
            error={errors.subdomain?.message}
            hint={
              subdomain || institutionName
                ? (() => {
                    const slug =
                      subdomain || slugify(institutionName) || "yourschool";
                    if (typeof window === "undefined")
                      return `${slug}.markerlms.app`;
                    const url = new URL(window.location.href);
                    url.host = `${slug}.${url.host}`;
                    url.pathname = "";
                    url.search = "";
                    url.hash = "";
                    return url.toString();
                  })()
                : undefined
            }
          >
            <input
              {...subdomainField}
              onChange={(e) => {
                subdomainField.onChange(e);
                setSubdomainTouched(true);
                setValue("subdomain", e.target.value, {
                  shouldDirty: true,
                  shouldTouch: true,
                  shouldValidate: true,
                });
              }}
              placeholder="northwind"
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="First name" error={errors.firstName?.message}>
              <input {...register("firstName")} className={inputClass} />
            </Field>
            <Field label="Last name" error={errors.lastName?.message}>
              <input {...register("lastName")} className={inputClass} />
            </Field>
          </div>

          <Field label="Work email" error={errors.email?.message}>
            <input
              type="email"
              {...register("email")}
              placeholder="admin@school.edu"
              className={inputClass}
            />
          </Field>

          <Field label="Password" error={errors.password?.message}>
            <input
              type="password"
              {...register("password")}
              placeholder="At least 8 characters"
              className={inputClass}
            />
          </Field>

          {serverError && (
            <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {submitting
              ? "Creating your institution…"
              : "Create institution account"}
          </button>
        </form>
      </div>
    </section>
  );
}
