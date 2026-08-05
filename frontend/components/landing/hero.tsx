"use client";

import Image from "next/image";
import { useState } from "react";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function Hero() {
  const [institutionName, setInstitutionName] = useState("");
  const subdomain = slugify(institutionName) || "yourschool";

  return (
    <section className="relative overflow-hidden px-6 pb-20 min-h-screen animated-gradient">
      {/* <div className="absolute inset-0 bg-[linear-gradient(rgba(27,33,49,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(27,33,49,0.1)_1px,transparent_1px)] bg-size-[34px_34px]" /> */}

      <nav className="flex items-center justify-between border-b border-border py-3">
        <Image
          src="/marker-logo.png"
          alt="Marker logo"
          width={120}
          height={20}
          objectFit="contain"
        />
        <a href="#register" className="text-sm font-medium text-background">
          Sign in
        </a>
      </nav>
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-8 pt-10">
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.1] text-white sm:text-6xl">
          Every school gets{" "}
          <span className="relative inline-block">
            its own address
            <svg
              className="absolute -bottom-2 left-0 w-full"
              viewBox="0 0 300 16"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M2 10.5C60 4 120 2 150 6C190 11 240 13 298 7"
                stroke="var(--primary)"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>
          </span>{" "}
          on Marker.
        </h1>

        <p className="max-w-xl text-lg text-white/80">
          Marker is a learning management system built around one idea: your
          institution, your lecturers, and your students live at their own
          subdomain — separate from every other school on the platform.
        </p>

        {/* Live subdomain preview — reflects the actual tenant routing */}
        <div className="w-full max-w-md">
          <label
            htmlFor="hero-institution"
            className="mb-2 block text-sm font-medium text-white/80"
          >
            Try your school&apos;s name
          </label>
          <input
            id="hero-institution"
            type="text"
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            placeholder="Northwind Academy"
            className="mb-3 w-full rounded-lg border border-border bg-white px-4 py-2.5 placeholder:text-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10"
          />
          <div className="flex items-center gap-3 rounded-lg border border-border bg-white px-4 py-3 font-mono text-sm text-foreground/60 shadow-sm">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
            </span>
            <span className="truncate">
              https://
              <span className="font-semibold text-primary">{subdomain}</span>
              .markerlms.app
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href="#register"
            className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Register your institution
          </a>
          <a
            href="#roles"
            className="text-sm font-medium text-white/80 underline underline-offset-4 hover:text-white"
          >
            See how roles work
          </a>
        </div>
      </div>
    </section>
  );
}
