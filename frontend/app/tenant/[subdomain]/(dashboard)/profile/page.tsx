"use client";

import { ProfileInfoCard } from "@/components/profile/profile-info-card";
import { ChangePasswordCard } from "@/components/profile/change-password-card";
import { ActiveSessionsCard } from "@/components/profile/active-sessions-card";
import { useAuth } from "@/context/auth-context";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function ProfilePage() {
  const { isLoading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-1 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Account & Profile</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          View your personal details, update your password, and manage active
          device sessions.
        </p>
      </div>

      <div className="space-y-6">
        <ProfileInfoCard />
        <ChangePasswordCard />
        <ActiveSessionsCard />
        <Button
          variant="destructive"
          className="bg-destructive text-white hover:bg-destructive/70 cursor-pointer w-full h-10"
          onClick={async () => {
            setIsLoggingOut(true);
            await logout();
            setIsLoggingOut(false);
          }}
          disabled={isLoggingOut}
        >
          <LogOut />
          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </div>
  );
}
