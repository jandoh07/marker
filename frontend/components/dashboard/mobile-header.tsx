import Link from "next/link";
import { InstitutionBrand } from "./institution-brand";
import { useAuth } from "@/context/auth-context";

export function MobileHeader() {
  const { institution } = useAuth();
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center border-b border-sidebar-border bg-sidebar text-sidebar-foreground px-3">
      <Link href={`/courses`} className="min-w-0 flex-1">
        <InstitutionBrand name={institution?.name || ""} logoUrl={null} />
      </Link>
    </header>
  );
}
