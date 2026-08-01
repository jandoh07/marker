import { Hero } from "@/components/landing/hero";
import { RoleCards } from "@/components/landing/role-cards";
import { RegisterForm } from "@/components/landing/register-form";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Hero />
      <RoleCards />
      <RegisterForm />

      <footer className="border-t border-rule-line px-6 py-8 text-sm text-ink-soft">
        Marker — a learning management system built for one school at a time.
      </footer>
    </main>
  );
}
