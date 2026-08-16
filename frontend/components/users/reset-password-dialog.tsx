"use client";
import { useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordInput } from "@marker/shared";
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
import { KeyRound, Eye, EyeOff } from "lucide-react";
import type { UserResponse } from "@marker/shared";

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserResponse | null;
  onSave: (newPassword: string) => Promise<void> | void;
}

export function ResetPasswordDialog({
  open,
  onOpenChange,
  user,
  onSave,
}: ResetPasswordDialogProps) {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "" },
  });

  if (!user) return null;

  const onSubmit = (data: ResetPasswordInput) => {
    onSave(data.password);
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

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 pb-4 px-2 md:px-0 mt-4">
            <div>
              <label className="text-xs font-medium block mb-1">
                New Password *
              </label>
              <div className="relative">
                <Input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter strong new password..."
                  aria-invalid={!!errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:text-popover-foreground/70 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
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
            <Button type="submit" size="sm" disabled={isSubmitting}>
              Update Password
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
