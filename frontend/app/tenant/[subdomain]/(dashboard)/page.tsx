"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const Dashboard = () => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.role !== "ADMIN") {
      router.replace("/courses");
    }
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading || (isAuthenticated && user?.role !== "ADMIN")) {
    return null; 
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold tracking-tight mb-4">Dashboard</h1>
      <div className="text-muted-foreground">
        {isAuthenticated
          ? `Authenticated as ${user?.firstName} ${user?.lastName} (${user?.role})`
          : "Not Authenticated"}
      </div>
    </div>
  );
};

export default Dashboard;
