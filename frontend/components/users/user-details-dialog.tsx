"use client";

import React from "react";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserCheck, Mail, Calendar, IdCard, Pencil } from "lucide-react";
import type { UserItem } from "./user-management-view";

interface UserDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserItem | null;
  roleSingle: "Lecturer" | "Student";
  onEdit: (user: UserItem) => void;
}

function getInitials(first: string, last: string) {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function UserDetailsDialog({
  open,
  onOpenChange,
  user,
  roleSingle,
  onEdit,
}: UserDetailsDialogProps) {
  if (!user) return null;

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="p-0 pb-4">
        <div className="">
          <div className="flex items-center gap-4 p-4 pt-6 mb-4 md:border-b md:border-popover-foreground/20 md:bg-popover-foreground/10">
            <Avatar className="h-14 w-14 border-2 border-popover-foreground/80">
              <AvatarFallback className="bg-popover-foreground/10 text-popover-foreground text-lg font-bold">
                {getInitials(user.firstName, user.lastName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-bold">
                {user.firstName} {user.lastName}
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-popover-foreground/10 text-popover-foreground mt-1">
                <UserCheck className="h-3 w-3" /> {roleSingle}
              </span>
            </div>
          </div>

          {/* User details */}
          <div className="space-y-3 text-sm text-popover-foreground px-4">
            <div className="flex items-center gap-3">
              <IdCard className="h-4 w-4 text-popover-foreground shrink-0" />
              <span className="font-mono">
                {user.schoolId || "No School ID Assigned"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-popover-foreground shrink-0" />
              <span className="font-mono">{user.email}</span>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-popover-foreground shrink-0" />
              <span className="font-mono">
                Joined on {formatDate(user.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <ResponsiveDialogFooter className="mt-5 w-full mx-auto border-popover-foreground/20">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              onEdit(user);
            }}
            className="text-foreground"
          >
            Edit Profile
          </Button>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
