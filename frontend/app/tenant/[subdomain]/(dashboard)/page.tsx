import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function TenantDashboardFallbackPage() {
  const cookieStore = await cookies();
  const sessionRole = cookieStore.get("sessionRole")?.value;

  if (sessionRole === "ADMIN") {
    redirect("/academic-terms");
  }

  redirect("/courses");
}
