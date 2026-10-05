import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ subdomain: string }>;
};

export default async function TenantDashboardFallbackPage({ params }: PageProps) {
  const { subdomain } = await params;
  const cookieStore = await cookies();
  const sessionRole =
    cookieStore.get(`sessionRole_${subdomain}`)?.value ||
    cookieStore.get("sessionRole")?.value;

  if (sessionRole === "ADMIN") {
    redirect("/academic-terms");
  }

  redirect("/courses");
}
