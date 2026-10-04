"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import type { Course } from "@marker/shared";

const courseFormSchema = z.object({
  name: z
    .string({ message: "Course name is required." })
    .min(2, "Course name must be at least 2 characters."),
  code: z
    .string({ message: "Course code is required." })
    .min(1, "Course code cannot be empty.")
    .max(20, "Course code must be 20 characters or fewer."),
  description: z.string().optional(),
});

export type CourseFormData = z.infer<typeof courseFormSchema>;

interface CourseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  editMode: boolean;
  onSave: (formData: CourseFormData) => Promise<void> | void;
}

export function CourseFormDialog({
  open,
  onOpenChange,
  course,
  editMode,
  onSave,
}: CourseFormDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseFormSchema),
    defaultValues:
      editMode && course
        ? {
            name: course.name,
            code: course.code,
            description: course.description ?? "",
          }
        : {
            name: "",
            code: "",
            description: "",
          },
  });

  const handleFormSubmit = async (data: CourseFormData) => {
    setSubmitError(null);
    try {
      await onSave(data);
    } catch (error: any) {
      setSubmitError(
        error.response?.data?.error ||
          error.message ||
          "An error occurred while saving the course.",
      );
    }
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader className="px-2 pt-2">
          <ResponsiveDialogTitle>
            {editMode ? "Edit Course" : "Create New Course"}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription className="sr-only md:not-sr-only">
            Enter the details for this course in the master academic catalog.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="space-y-4 pt-4 px-2">
            <div className="flex flex-col md:grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-medium block mb-1">
                  Course Name *
                </label>
                <Input
                  {...register("name")}
                  placeholder="e.g. Introduction to Databases"
                  aria-invalid={!!errors.name}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium block mb-1">
                  Course Code *
                </label>
                <Input
                  {...register("code")}
                  placeholder="e.g. CS201"
                  aria-invalid={!!errors.code}
                />
                {errors.code && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.code.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium block mb-1">
                Description (Optional)
              </label>
              <textarea
                {...register("description")}
                rows={3}
                placeholder="Brief summary of course topics, prerequisites, or objectives..."
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          {submitError && (
            <div className="p-2 rounded-lg mt-4 mx-2 text-sm font-medium text-destructive bg-destructive/20">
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
              {editMode ? "Save Changes" : "Create Course"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
