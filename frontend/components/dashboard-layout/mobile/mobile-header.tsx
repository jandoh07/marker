import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import Image from "next/image";

export function MobileHeader() {
  const { institution } = useAuth();
  const logoUrl = "";

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center border-b border-sidebar-border bg-sidebar text-sidebar-foreground px-3">
      <Link href={`/courses`} className="min-w-0 flex-1">
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={`${institution?.name || ""} logo`}
            className="h-8 w-8 shrink-0 rounded-md object-contain"
          />
        ) : (
          <div className="flex shrink-0 items-center justify-center rounded-md text-lg font-semibold truncate">
            {institution?.name || ""}
          </div>
        )}
      </Link>
    </header>
  );
}
