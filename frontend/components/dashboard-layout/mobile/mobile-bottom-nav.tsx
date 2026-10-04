"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems, isNavItemActive } from "@/utils/nav-config";
import { useAuth } from "@/context/auth-context";
import { User } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-sidebar-border bg-sidebar text-sidebar-foreground/70">
      {navItems.map((item) => {
        const isActive = isNavItemActive(pathname, item.href);
        const isAccessible = user?.role ? item.role.includes(user.role) : false;

        if (!isAccessible || item.mobilePosition === "hamburger") {
          return null;
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-1 flex-col items-center justify-center gap-1 ${
              isActive ? "text-sidebar-foreground" : ""
            }`}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-xs font-medium">
              {item.title === "Academic Terms" ? "Terms" : item.title}
            </span>
          </Link>
        );
      })}
      <Link
        href="/profile"
        className={`flex flex-1 flex-col items-center justify-center gap-1 ${
          isNavItemActive(pathname, "/profile") ? "text-primary" : ""
        }`}
      >
        <User className="h-5 w-5" />
        <span className="text-xs font-medium">Profile</span>
      </Link>
    </nav>
  );
}
