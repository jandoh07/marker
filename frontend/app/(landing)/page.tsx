import { Hero } from "@/components/landing/hero";
import { RoleCards } from "@/components/landing/role-cards";
import { RegisterForm } from "@/components/landing/register-form";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <nav className="py-3 px-6 bg-white/5 backdrop-blur-sm absolute top-0 left-0 z-20 w-full border-b border-white/20">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <Image
            src="/marker-logo.png"
            alt="Marker logo"
            width={120}
            height={20}
            style={{ objectFit: "contain" }}
          />
          <Link
            href="#register"
            className="hidden md:block rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            Register your school
          </Link>
          <Link
            href="#register"
            className="block md:hidden rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            Register
          </Link>
        </div>
      </nav>
      <Hero />
      <RoleCards />
      <RegisterForm />
      <footer className="border-t border-border animated-gradient px-6 py-12 text-primary-foreground">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xs">
              <p className="font-display text-lg font-semibold">Marker</p>
              <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/80">
                A learning management system built for institutions that want
                their own private space — courses, quizzes, assignments, and
                more.
              </p>
            </div>

            <div className="flex gap-12">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider">
                  Platform
                </p>
                <ul className="space-y-2 text-sm text-primary-foreground/80">
                  <li>
                    <a
                      href="#roles"
                      className="hover:text-foreground transition"
                    >
                      How it works
                    </a>
                  </li>
                  <li>
                    <a
                      href="#register"
                      className="hover:text-foreground transition"
                    >
                      Register institution
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider">
                  Roles
                </p>
                <ul className="space-y-2 text-sm text-primary-foreground/80">
                  <li>Admin</li>
                  <li>Lecturer</li>
                  <li>Student</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-1 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">
              © {new Date().getFullYear()} Marker. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
