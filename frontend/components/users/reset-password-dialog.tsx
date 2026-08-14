"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KeyRound } from "lucide-react";
import type { UserItem } from "./user-management-view";

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserItem | null;
  onSave: (newPassword: string) => void;
}

export function ResetPasswordDialog({
  open,
  onOpenChange,
  user,
  onSave,
}: ResetPasswordDialogProps) {
  const [newPassword, setNewPassword] = useState("");

  // Reset password field when dialog opens
  useEffect(() => {
    if (open) {
      setNewPassword("");
    }
  }, [open]);

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(newPassword);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent>
        <ResponsiveDialogHeader className="pt-2">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 hidden md:block">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <ResponsiveDialogTitle>Reset User Password</ResponsiveDialogTitle>
              <ResponsiveDialogDescription>
                Setting a new password for {user.firstName} {user.lastName}
              </ResponsiveDialogDescription>
            </div>
          </div>
        </ResponsiveDialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 pb-4 px-2 md:px-0 mt-4">
            <div>
              <label className="text-xs font-medium block mb-1">
                New Password *
              </label>
              <Input
                required
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter strong new password..."
              />
            </div>
          </div>

          <ResponsiveDialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-foreground"
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Update Password
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
