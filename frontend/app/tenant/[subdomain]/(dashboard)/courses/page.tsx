"use client";

import { useAuth } from "@/context/auth-context";
import { AdminCoursesView } from "@/components/courses/admin-courses-view";
import { NonAdminCoursesView } from "@/components/courses/non-admin-courses-view";
import { Loader2 } from "lucide-react";

export default function CoursesPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isAdmin) {
    return <AdminCoursesView />;
  }

  return <NonAdminCoursesView />;
}
