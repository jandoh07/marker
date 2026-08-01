"use client";

import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// NOTE: this mirrors your backend's registerSchema. If you already export it
// from a shared package/types folder, delete this and import it instead —
// keeping one copy avoids the two drifting apart.
const registerSchema = z.object({
  institutionName: z
    .string({ message: "Institution name is required." })
    .min(2, "Institution name must be at least 2 characters."),
  subdomain: z
    .string({ message: "Subdomain is required." })
    .min(2, "Subdomain must be at least 2 characters.")
    .regex(
      /^[a-z0-9-]+$/,
      "Subdomain can only contain lowercase letters, numbers, and hyphens.",
    ),
  firstName: z
    .string({ message: "First name is required." })
    .min(1, "First name cannot be empty."),
  lastName: z
    .string({ message: "Last name is required." })
    .min(1, "Last name cannot be empty."),
  email: z.email("Invalid email address."),
  password: z
    .string({ message: "Password is required." })
    .min(8, "Password must be at least 8 characters long."),
});

type RegisterValues = z.infer<typeof registerSchema>;

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const inputClass =
  "w-full rounded-lg border border-rule-line bg-white px-4 py-2.5 text-ink placeholder:text-ink-soft/60 focus:border-marker-blue focus:outline-none focus:ring-2 focus:ring-marker-blue-soft";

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
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && !error && (
        <span className="mt-1 block font-mono text-xs text-ink-soft">
          {hint}
        </span>
      )}
      {error && (
        <span className="mt-1 block text-xs text-marker-red">{error}</span>
      )}
    </label>
  );
}

export function RegisterForm() {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [subdomainTouched, setSubdomainTouched] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const institutionName = watch("institutionName");

  function handleInstitutionNameChange(value: string) {
    setValue("institutionName", value);
    if (!subdomainTouched) {
      setValue("subdomain", slugify(value));
    }
  }

  async function onSubmit(values: RegisterValues) {
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message ?? "Registration failed. Try again.");
      }

      window.location.href = `https://${values.subdomain}.markerlms.app/dashboard`;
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
        <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Register your institution
        </h2>
        <p className="mt-2 text-ink-soft">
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
              {...register("institutionName")}
              onChange={(e) => handleInstitutionNameChange(e.target.value)}
              placeholder="Northwind Academy"
              className={inputClass}
            />
          </Field>

          <Field
            label="Subdomain"
            error={errors.subdomain?.message}
            hint={
              institutionName
                ? `${slugify(institutionName) || "yourschool"}.markerlms.app`
                : undefined
            }
          >
            <input
              {...register("subdomain")}
              onChange={(e) => {
                setSubdomainTouched(true);
                setValue("subdomain", e.target.value);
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
            <p className="rounded-lg bg-marker-red-soft px-4 py-2 text-sm text-marker-red">
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-marker-blue px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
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
