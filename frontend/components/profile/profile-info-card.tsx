"use client";

import { useAuth } from "@/context/auth-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Building2, IdCard, Mail, ShieldCheck, User } from "lucide-react";

export function ProfileInfoCard() {
  const { user, institution } = useAuth();

  if (!user) return null;

  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const initials =
    `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() ||
    "U";

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Profile Details</CardTitle>
            <CardDescription>
              Your personal account and institutional membership details.
            </CardDescription>
          </div>
          <Badge className="bg-card-foreground/10 text-card-foreground border-card-foreground/20 mx-auto md:mx-0">
            <User className="h-3.5 w-3.5 mr-1" />
            {user.role}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-6 border-b">
          <Avatar className="h-20 w-20 rounded-2xl text-xl font-semibold border-2 border-border/60 shadow-xs mx-auto md:mx-0">
            <AvatarFallback className="bg-primary/10 text-primary rounded-2xl">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-lg font-bold tracking-tight">{fullName}</h2>
            <div className="flex items-center gap-2 text-sm text-card-foreground/70">
              <Building2 className="h-4 w-4" />
              <span>{institution?.name || "Institution"}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
          <div className="space-y-1.5 p-3.5 rounded-xl border bg-muted/10">
            <span className="text-xs font-medium text-card-foreground flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" /> Email Address
            </span>
            <p className="text-sm font-semibold truncate">
              {user.email || (
                <span className="text-card-foreground/70 font-normal">
                  Not provided
                </span>
              )}
            </p>
          </div>

          <div className="space-y-1.5 p-3.5 rounded-xl border bg-muted/10">
            <span className="text-xs font-medium text-card-foreground flex items-center gap-1.5">
              <IdCard className="h-3.5 w-3.5" /> School / Student ID
            </span>
            <p className="text-sm font-semibold truncate font-mono">
              {user.schoolId || (
                <span className="text-card-foreground/70 font-normal font-sans">
                  Not assigned
                </span>
              )}
            </p>
          </div>

          <div className="space-y-1.5 p-3.5 rounded-xl border bg-muted/10">
            <span className="text-xs font-medium text-card-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Role & Permissions
            </span>
            <p className="text-sm font-semibold capitalize">
              {user.role.toLowerCase()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
