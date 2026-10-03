"use client";

import type { ReactNode } from "react";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "./desktop/app-sidebar";
import { MobileHeader } from "./mobile/mobile-header";
import { MobileBottomNav } from "./mobile/mobile-bottom-nav";
import { useIsMobile } from "@/hooks/use-mobile";

type DashboardLayoutProps = {
  initialIsMobile: boolean;
  children: ReactNode;
};

export function DashboardLayout({
  initialIsMobile,
  children,
}: DashboardLayoutProps) {
  const isMobile = useIsMobile(initialIsMobile);

  if (isMobile) {
    return (
      <div className="min-h-screen bg-sidebar/10">
        <MobileHeader />
        <main className="px-2 pb-20 pt-4">{children}</main>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="max-h-[98vh] overflow-y-auto custom-scrollbar">
        <SidebarTrigger className="absolute top-4 left-4" />
        <main className="flex-1 px-6 py-6 bg-sidebar/10">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
