import { AuthProvider } from "@/context/auth-context";

export default function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full flex flex-col" suppressHydrationWarning>
      <AuthProvider>{children}</AuthProvider>
    </div>
  );
}
