"use client";

import type { ReactNode } from "react";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { MobileHeader } from "./mobile-header";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { useIsMobile } from "@/hooks/use-mobile";

type DashboardShellProps = {
  initialIsMobile: boolean;
  children: ReactNode;
};

export function DashboardShell({
  initialIsMobile,
  children,
}: DashboardShellProps) {
  const isMobile = useIsMobile(initialIsMobile);

  if (isMobile) {
    return (
      <div className="min-h-screen bg-sidebar/10">
        <MobileHeader />
        <main className="px-4 pb-20 pt-4">{children}</main>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* <header className="flex h-14 items-center gap-2 border-b border-rule-line px-4"></header> */}
        <main className="flex-1 px-6 py-6 bg-sidebar/10">
          <SidebarTrigger />
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
