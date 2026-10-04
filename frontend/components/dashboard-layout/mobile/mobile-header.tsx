"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import Image from "next/image";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navItems, isNavItemActive } from "@/utils/nav-config";
import { useState } from "react";

export function MobileHeader() {
  const { institution, user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rawLogoUrl = institution?.logoUrl || "";
  const logoUrl = rawLogoUrl
    ? rawLogoUrl.replace("//minio:", "//localhost:")
    : "";

  const hamburgerItems = navItems.filter((item) => {
    const isAccessible = user?.role ? item.role.includes(user.role) : false;
    return isAccessible && item.mobilePosition === "hamburger";
  });

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar text-sidebar-foreground px-3">
      <Link href={`/`} className="min-w-0 flex-1 h-8">
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={`${institution?.name || ""} logo`}
            width={100}
            height={32}
            className="shrink-0 rounded-md object-contain object-left h-full w-auto max-w-full"
          />
        ) : (
          <div className="text-lg font-semibold truncate">
            {institution?.name || ""}
          </div>
        )}
      </Link>

      {hamburgerItems.length > 0 && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <button className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted/20">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </button>
            }
          />
          <SheetContent
            side="right"
            className="w-[80vw] max-w-sm sm:max-w-sm p-0 flex flex-col gap-0 border-l border-border/10"
          >
            <SheetHeader className="p-4 border-b border-border/10 text-left">
              <SheetTitle>More</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col py-2">
              {hamburgerItems.map((item) => {
                const isActive = isNavItemActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors hover:bg-muted/10 ${
                      isActive
                        ? "text-primary bg-primary/5"
                        : "text-popover-foreground"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.title}
                  </Link>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </header>
  );
}
