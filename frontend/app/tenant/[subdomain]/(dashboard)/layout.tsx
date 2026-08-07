import { getIsMobileFromUserAgent } from "@/lib/get-is-mobile-from-user-agent";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function TenantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}) {
  const isMobile = await getIsMobileFromUserAgent();

  return <DashboardShell initialIsMobile={isMobile}>{children}</DashboardShell>;
}
