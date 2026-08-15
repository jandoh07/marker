"use client";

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
import type { UserItem } from "./user-management-view";

const userFormSchema = createUserSchema.extend({
  password: z.string().optional(),
});

export type UserFormData = z.infer<typeof userFormSchema>;

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserItem | null;
  editMode: boolean;
  roleSingle: "Lecturer" | "Student";
  onSave: (formData: UserFormData) => void;
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  editMode,
  roleSingle,
  onSave,
}: UserFormDialogProps) {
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
          <ResponsiveDialogDescription>
            Enter the user information below. Fields marked with * are required.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form onSubmit={handleSubmit(onSave)}>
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
                placeholder="e.g. 260001 (Leave blank to auto-generate)"
              />
            </div>

            {!editMode && (
              <div>
                <label className="text-xs font-medium block mb-1">
                  Initial Password (Optional)
                </label>
                <Input
                  {...register("password")}
                  type="password"
                  placeholder="Leave blank to use default institution pattern"
                />
              </div>
            )}
          </div>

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
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
