import { Hero } from "@/components/landing/hero";
import { RoleCards } from "@/components/landing/role-cards";
import { RegisterForm } from "@/components/landing/register-form";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <RoleCards />
      <RegisterForm />

      <footer className="border-t border-border px-6 py-8 text-sm text-muted-foreground">
        Marker — a learning management system built for one school at a time.
      </footer>
    </main>
  );
}
