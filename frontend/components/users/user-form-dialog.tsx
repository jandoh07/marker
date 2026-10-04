"use client";
import { useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createUserSchema } from "@marker/shared";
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
import type { UserResponse } from "@marker/shared";

const userFormSchema = createUserSchema.extend({
  password: z.string().optional(),
});

export type UserFormData = z.infer<typeof userFormSchema>;

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserResponse | null;
  editMode: boolean;
  roleSingle: "Lecturer" | "Student";
  onSave: (formData: UserFormData) => Promise<void> | void;
}

import { useInstitutionSettings } from "@/hooks/use-institution";
import { Loader2, Eye, EyeOff } from "lucide-react";

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  editMode,
  roleSingle,
  onSave,
}: UserFormDialogProps) {
  const { data: settings, isLoading: isSettingsLoading } =
    useInstitutionSettings();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleFormSubmit = async (data: UserFormData) => {
    setSubmitError(null);
    try {
      await onSave(data);
    } catch (error: any) {
      setSubmitError(
        error.response?.data?.error || error.message || "An error occurred",
      );
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues:
      editMode && user
        ? {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email ?? "",
            schoolId: user.schoolId ?? "",
            password: "",
          }
        : {
            firstName: "",
            lastName: "",
            email: "",
            schoolId: "",
            password: "",
          },
  });

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader className="px-2 pt-2">
          <ResponsiveDialogTitle>
            {editMode ? `Edit ${roleSingle}` : `Add New ${roleSingle}`}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription className="sr-only md:not-sr-only">
            Enter the user information below. Fields marked with * are required.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        {isSettingsLoading ? (
          <div className="p-8 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="space-y-4 pt-4 px-2">
              <div className="flex flex-col md:grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium block mb-1">
                    First Name *
                  </label>
                  <Input
                    {...register("firstName")}
                    placeholder="e.g. Jane"
                    aria-invalid={!!errors.firstName}
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">
                    Last Name *
                  </label>
                  <Input
                    {...register("lastName")}
                    placeholder="e.g. Doe"
                    aria-invalid={!!errors.lastName}
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium block mb-1">
                  Email Address *
                </label>
                <Input
                  {...register("email")}
                  type="email"
                  placeholder="e.g. jane.doe@university.edu"
                  aria-invalid={!!errors.email}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium block mb-1">
                  School ID (Optional)
                </label>
                <Input
                  {...register("schoolId")}
                  placeholder={
                    settings?.generateSchoolId
                      ? `Leave blank to auto-generate (Pattern: ${settings.schoolIdPattern})`
                      : "e.g. 260001"
                  }
                />
              </div>

              {!editMode && (
                <div>
                  <label className="text-xs font-medium block mb-1">
                    Initial Password (Optional)
                  </label>
                  <div className="relative">
                    <Input
                      {...register("password")}
                      type={showPassword ? "text" : "password"}
                      placeholder={`Leave blank to use default (Pattern: ${
                        settings?.passwordPattern || "ChangeMe123!"
                      })`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 hover:text-popover-foreground/60 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {submitError && (
              <div className="p-2 rounded-lg mt-4 text-sm font-medium text-destructive bg-destructive/20">
                {submitError}
              </div>
            )}
            <ResponsiveDialogFooter className="mt-6">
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
                {editMode ? "Save Changes" : `Create ${roleSingle}`}
              </Button>
            </ResponsiveDialogFooter>
          </form>
        )}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
