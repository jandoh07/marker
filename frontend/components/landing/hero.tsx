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

function buildPreviewUrl(subdomain: string) {
  if (typeof window === "undefined") {
    return `https://${subdomain}.markerlms.app`;
  }
  const url = new URL(window.location.href);
  url.host = `${subdomain}.${url.host}`;
  url.pathname = "";
  url.search = "";
  url.hash = "";
  return url.toString();
}

export function Hero() {
  const [institutionName, setInstitutionName] = useState("");
  const subdomain = slugify(institutionName) || "yourschool";

  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-10 min-h-screen animated-gradient">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 flex flex-col h-full">
        <div className="mx-auto flex max-w-7xl w-full flex-col items-center justify-center gap-4 pt-16 md:pt-28 pb-4 md:flex-row">
          <div className="flex flex-col items-start gap-6 sm:gap-8 w-full md:flex-1 min-w-0">
            <h1 className="max-w-2xl font-display text-3xl sm:text-4xl md:text-5xl font-semibold leading-[1.15] text-white tracking-tight">
              Teaching and learning,{" "}
              <span className="relative inline-block">
                built for your institution.
                <svg
                  className="absolute -bottom-2 left-0 w-full hidden md:block"
                  viewBox="0 0 500 16"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 10.5C100 4 200 2 250 6C320 11 400 13 498 7"
                    stroke="var(--primary)"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="max-w-md text-sm sm:text-lg text-white/75 leading-relaxed">
              Marker is a learning management system where admins set up
              courses, lecturers post notes, quizzes, and assignments, and
              students submit work — all within a private space dedicated to
              your school.
            </p>

            <div className="w-full max-w-md min-w-0">
              <label
                htmlFor="hero-institution"
                className="mb-2 block text-sm font-medium text-white/80"
              >
                See your school&apos;s portal address
              </label>
              <input
                id="hero-institution"
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                placeholder="Northwind Academy"
                className="mb-3 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder:text-white/40 backdrop-blur-sm focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/10"
              />
              <div className="flex items-center gap-2.5 sm:gap-3 rounded-lg border border-white/15 bg-white/10 px-3 sm:px-4 py-2.5 sm:py-3 font-mono text-xs sm:text-sm text-white/60 shadow-sm backdrop-blur-sm min-w-0 w-full overflow-hidden">
                <span className="flex shrink-0 gap-1.5">
                  <span className="size-2 md:size-2.5 rounded-full bg-red-400" />
                  <span className="size-2 md:size-2.5 rounded-full bg-amber-400" />
                  <span className="size-2 md:size-2.5 rounded-full bg-green-400" />
                </span>
                <span className="truncate min-w-0 flex-1">
                  <span className="text-white/80">
                    {buildPreviewUrl(subdomain).split(subdomain)[0]}
                  </span>
                  <span className="font-semibold text-white">{subdomain}</span>
                  <span className="text-white/80">
                    {buildPreviewUrl(subdomain).split(subdomain)[1]}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2 w-full">
              <a
                href="#register"
                className="w-full sm:w-auto text-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary transition hover:bg-white/90"
              >
                Register your institution
              </a>
              <a
                href="#roles"
                className="w-full sm:w-auto text-center py-2 sm:py-0 text-sm font-medium text-white/75 underline underline-offset-4 hover:text-white"
              >
                See how it works →
              </a>
            </div>
          </div>

          <div className="hidden md:flex md:flex-1 md:items-start md:justify-center md:pt-4">
            <div className="relative w-full max-w-3xl pb-16 pr-10">
              <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm shadow-2xl overflow-hidden">
                <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-2 py-2">
                  <span className="h-2 w-2 rounded-full bg-red-400" />
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="h-2 w-2 rounded-full bg-green-400" />
                  <div className="ml-3 flex-1 rounded-md bg-white/10 px-3 py-0.5 font-mono text-xs text-white/80 truncate">
                    {(() => {
                      const base = buildPreviewUrl(subdomain);
                      return base.replace(/\/$/, "") + "/dashboard";
                    })()}
                  </div>
                </div>
                <div className="relative aspect-1600/779 w-full">
                  <Image
                    src="/app-preview.png"
                    alt="Marker dashboard screenshot"
                    fill
                    className="object-contain object-left"
                  />
                </div>
              </div>

              <div className="absolute bottom-0 right-0 w-36 drop-shadow-2xl">
                <div className="relative rounded-2xl border-3 border-sidebar/80 bg-white/70 backdrop-blur-md overflow-hidden shadow-xl">
                  <div className="flex justify-center h-0.5 bg-sidebar" />
                  <div
                    className="relative overflow-hidden"
                    style={{ aspectRatio: "215/466" }}
                  >
                    <Image
                      src="/app-preview-mobile.png"
                      alt="Marker mobile view"
                      fill
                      className="object-contain object-top-left"
                    />
                  </div>
                  <div className="flex justify-center h-0.5 bg-sidebar" />
                </div>
              </div>

              <div className="absolute -inset-4 -z-10 rounded-2xl bg-primary/20 blur-3xl" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
