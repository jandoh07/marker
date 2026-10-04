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
import type { AcademicTerm } from "@marker/shared";
import {
  useCreateAcademicTerm,
  useUpdateAcademicTerm,
} from "@/hooks/use-academic-terms";
import { toast } from "@/components/ui/toast";

const termFormSchema = z
  .object({
    name: z
      .string({ message: "Term name is required." })
      .min(2, "Term name must be at least 2 characters."),
    startDate: z
      .string({ message: "Start date is required." })
      .min(1, "Start date is required."),
    endDate: z
      .string({ message: "End date is required." })
      .min(1, "End date is required."),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true;
      return new Date(data.startDate) < new Date(data.endDate);
    },
    {
      message: "End date must be after start date.",
      path: ["endDate"],
    },
  );

export type TermFormData = z.infer<typeof termFormSchema>;

interface TermFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  term: AcademicTerm | null;
  editMode: boolean;
  onSuccess?: (id: string) => void;
}

export function TermFormDialog({
  open,
  onOpenChange,
  term,
  editMode,
  onSuccess,
}: TermFormDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const createTerm = useCreateAcademicTerm();
  const updateTerm = useUpdateAcademicTerm();

  const formatDateForInput = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toISOString().split("T")[0];
    } catch {
      return "";
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TermFormData>({
    resolver: zodResolver(termFormSchema),
    defaultValues:
      editMode && term
        ? {
            name: term.name,
            startDate: formatDateForInput(term.startDate),
            endDate: formatDateForInput(term.endDate),
          }
        : {
            name: "",
            startDate: "",
            endDate: "",
          },
  });

  const handleFormSubmit = async (data: TermFormData) => {
    setSubmitError(null);
    const payload = {
      name: data.name.trim(),
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
    };
    try {
      if (editMode && term) {
        const updated = await updateTerm.mutateAsync({
          id: term.id,
          data: payload,
        });
        toast.add({
          title: "Academic term updated successfully",
          type: "success",
        });
        onSuccess?.(updated.data.id);
      } else {
        const created = await createTerm.mutateAsync(payload);
        toast.add({
          title: "Academic term created successfully",
          type: "success",
        });
        onSuccess?.(created.data.id);
      }
      onOpenChange(false);
    } catch (error: any) {
      setSubmitError(
        error.response?.data?.error ||
          error.message ||
          "An error occurred while saving the academic term.",
      );
    }
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader className="px-2 pt-2">
          <ResponsiveDialogTitle>
            {editMode ? "Edit Academic Term" : "Create New Academic Term"}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription className="sr-only md:not-sr-only">
            Specify the term name and active date boundaries for this academic
            session.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="space-y-4 pt-4 px-2">
            <div>
              <label className="text-xs font-medium block mb-1">
                Term Name *
              </label>
              <Input
                {...register("name")}
                placeholder="e.g. First Semester 2025/2026"
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium block mb-1">
                  Start Date *
                </label>
                <Input
                  type="date"
                  {...register("startDate")}
                  aria-invalid={!!errors.startDate}
                />
                {errors.startDate && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.startDate.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-medium block mb-1">
                  End Date *
                </label>
                <Input
                  type="date"
                  {...register("endDate")}
                  aria-invalid={!!errors.endDate}
                />
                {errors.endDate && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.endDate.message}
                  </p>
                )}
              </div>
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
              {editMode ? "Save Changes" : "Create Term"}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
