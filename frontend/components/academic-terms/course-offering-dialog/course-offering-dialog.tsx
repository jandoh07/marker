"use client";

import { useState, useEffect } from "react";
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
import { ChevronRight, ArrowLeft, ArrowRight } from "lucide-react";
import type { CourseOffering } from "@marker/shared";
import {
  useCreateCourseOffering,
  useUpdateCourseOffering,
} from "@/hooks/use-course-offerings";
import { toast } from "@/components/ui/toast";
import { SelectCourseStep } from "./select-course-step";
import { AssignLecturerStep } from "./assign-lecturer-step";

const courseOfferingFormSchema = z.object({
  courseId: z.uuid({ message: "Please select a course." }),
  lecturerId: z.uuid({ message: "Please assign a lecturer." }),
});

export type CourseOfferingFormData = z.infer<typeof courseOfferingFormSchema>;

interface CourseOfferingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  termId: string;
  termName: string;
  offering: CourseOffering | null;
  editMode: boolean;
  onSuccess?: () => void;
}

export function CourseOfferingDialog({
  open,
  onOpenChange,
  termId,
  termName,
  offering,
  editMode,
  onSuccess,
}: CourseOfferingDialogProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const createOffering = useCreateCourseOffering();
  const updateOffering = useUpdateCourseOffering();

  const {
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CourseOfferingFormData>({
    resolver: zodResolver(courseOfferingFormSchema),
    defaultValues: {
      courseId: "",
      lecturerId: "",
    },
  });

  const selectedCourseId = watch("courseId");
  const selectedLecturerId = watch("lecturerId");

  useEffect(() => {
    if (open) {
      setSubmitError(null);

      if (editMode && offering) {
        setCurrentStep(2);
        reset({
          courseId: offering.courseId,
          lecturerId: offering.lecturerId,
        });
      } else {
        setCurrentStep(1);
        reset({
          courseId: "",
          lecturerId: "",
        });
      }
    }
  }, [open, editMode, offering, reset]);

  const selectedCourse = editMode && offering ? offering.course : null;

  const handleFormSubmit = async (data: CourseOfferingFormData) => {
    setSubmitError(null);
    try {
      if (editMode && offering) {
        await updateOffering.mutateAsync({
          id: offering.id,
          data: { lecturerId: data.lecturerId },
        });
        toast.add({
          title: "Course offering instructor updated successfully",
          type: "success",
        });
      } else {
        await createOffering.mutateAsync({
          courseId: data.courseId,
          termId,
          lecturerId: data.lecturerId,
        });
        toast.add({
          title: "Course offering created successfully",
          type: "success",
        });
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      setSubmitError(
        error.response?.data?.error ||
          error.message ||
          "Failed to save course offering.",
      );
    }
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-xl max-h-[85vh] flex flex-col overflow-hidden p-0 pt-4">
        <ResponsiveDialogHeader className="md:px-4 pt-2 shrink-0">
          <div className="flex items-center justify-between">
            <ResponsiveDialogTitle>
              {editMode
                ? "Edit Course Offering"
                : currentStep === 1
                  ? "Select Course"
                  : "Assign Lecturer"}
            </ResponsiveDialogTitle>

            {!editMode && (
              <div className="flex items-center gap-1 text-[11px] font-medium bg-popover-foreground/40 px-2.5 py-1 rounded-full">
                <span
                  className={
                    currentStep === 1
                      ? "font-bold text-popover-foreground"
                      : "text-popover-foreground/70"
                  }
                >
                  1. Course
                </span>
                <ChevronRight className="h-3 w-3" />
                <span
                  className={
                    currentStep === 2
                      ? "font-bold text-popover-foreground"
                      : "text-popover-foreground/70"
                  }
                >
                  2. Lecturer
                </span>
              </div>
            )}
          </div>

          <ResponsiveDialogDescription className="sr-only md:not-sr-only">
            {editMode
              ? `Update the instructor assigned to this course offering in ${termName}.`
              : currentStep === 1
                ? `Choose a course from your master catalog to offer in ${termName}.`
                : `Assign an active faculty lecturer to teach the selected course in ${termName}.`}
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        {(currentStep === 2 || editMode) && selectedCourse && (
          <div className="mx-2 mt-2 p-3 rounded-xl border border-popover-foreground/20 bg-popover-foreground/5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono px-2 py-0.5 rounded-md bg-popover-foreground text-popover text-xs font-bold shrink-0">
                {selectedCourse.code}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">
                  {selectedCourse.name}
                </p>
                {selectedCourse.description && (
                  <p className="text-[11px] text-popover-foreground/70 truncate">
                    {selectedCourse.description}
                  </p>
                )}
              </div>
            </div>

            {!editMode && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCurrentStep(1)}
                className="text-xs h-7 px-2 text-primary hover:text-primary hover:bg-primary/10 shrink-0 cursor-pointer"
              >
                Change
              </Button>
            )}
          </div>
        )}

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex flex-col flex-1 overflow-hidden mt-1"
        >
          <div className="space-y-3 px-4 pt-2 overflow-y-auto custom-scrollbar flex-1 pr-1">
            {currentStep === 1 && !editMode && (
              <SelectCourseStep
                selectedCourseId={selectedCourseId}
                onSelect={(id) =>
                  setValue("courseId", id, { shouldValidate: true })
                }
                error={errors.courseId?.message}
              />
            )}

            {(currentStep === 2 || editMode) && (
              <AssignLecturerStep
                selectedLecturerId={selectedLecturerId}
                onSelect={(id) =>
                  setValue("lecturerId", id, { shouldValidate: true })
                }
                error={errors.lecturerId?.message}
              />
            )}
          </div>

          {submitError && (
            <div className="p-2 rounded-lg mt-3 mx-2 text-sm font-medium text-destructive bg-destructive/20">
              {submitError}
            </div>
          )}

          <ResponsiveDialogFooter className="pb-4 md:pb-7 pt-3 px-4 w-full mx-auto border-t border-border shrink-0 flex items-center justify-between">
            {currentStep === 1 && !editMode && (
              <div className="flex justify-between items-center w-full">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  className="text-foreground cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={!selectedCourseId}
                  onClick={() => setCurrentStep(2)}
                  className="gap-1.5 cursor-pointer"
                >
                  Next: Assign Lecturer
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}

            {(currentStep === 2 || editMode) && (
              <div className="flex justify-between items-center w-full">
                {!editMode ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentStep(1)}
                    className="gap-1.5 text-foreground cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenChange(false)}
                    className="text-foreground cursor-pointer"
                  >
                    Cancel
                  </Button>
                )}

                <Button
                  type="submit"
                  size="sm"
                  disabled={
                    isSubmitting || !selectedCourseId || !selectedLecturerId
                  }
                  className="cursor-pointer"
                >
                  {editMode ? "Save Changes" : "Assign Course to Term"}
                </Button>
              </div>
            )}
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
