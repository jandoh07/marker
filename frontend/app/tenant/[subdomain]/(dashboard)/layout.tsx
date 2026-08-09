import { isMobileServer } from "@/utils/is-mobile-server";
import { DashboardLayout } from "@/components/dashboard-layout/dashboard-layout";

export default async function TenantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isMobile = await isMobileServer();

  return (
    <DashboardLayout initialIsMobile={isMobile}>{children}</DashboardLayout>
  );
}
