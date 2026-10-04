"use client";

import { useState } from "react";
import { AssignmentsTab } from "@/components/courses/course-details-view/assignments-tab";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/auth-context";
import { useCurrentAcademicTerm } from "@/hooks/use-academic-terms";
import { useCourseOfferings } from "@/hooks/use-course-offerings";
import { Calendar, Check, ChevronDown, Loader2 } from "lucide-react";

interface CourseOption {
  id: string;
  name: string;
}

const AssignmentsPage = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [selectedCourse, setSelectedCourse] = useState<CourseOption>({
    id: "ALL",
    name: "All Courses",
  });
  const isLecturer = user?.role === "LECTURER";

  const { data: currentTerm, isLoading: isTermLoading } =
    useCurrentAcademicTerm();
  const { data: offeringsData, isLoading: isOfferingsLoading } =
    useCourseOfferings(currentTerm?.id);

  const offerings = offeringsData?.data || [];

  const courseOptions: CourseOption[] = [
    { id: "ALL", name: "All Courses" },
    ...offerings.map((o) => ({
      id: o.id,
      name: `${o.course.code} - ${o.course.name}`,
    })),
  ];

  if (isAuthLoading || isTermLoading || isOfferingsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-1.5 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:pb-4 border-b border-border/70">
        <div className="hidden md:block">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Assignments
          </h1>
          <p className="text-sm text-foreground/70 mt-1">
            {isLecturer
              ? "Manage coursework assignments, review submissions, and grade student work."
              : "View upcoming assignments, submit coursework, and check your grades."}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  className="h-10 px-3.5 gap-2 font-medium bg-card text-card-foreground hover:text-card-foreground/80 hover:bg-card/80 aria-expanded:bg-card aria-expanded:text-card-foreground shadow-xs border-border/80 cursor-pointer"
                >
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span className="truncate max-w-50 sm:max-w-none text-sm text-card-foreground">
                    {selectedCourse.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60 ml-1 shrink-0" />
                </Button>
              }
            />
            <DropdownMenuContent
              align="end"
              className="max-h-64 w-64 custom-scrollbar"
            >
              {courseOptions.map((course) => {
                const isSelected = selectedCourse.id === course.id;
                return (
                  <DropdownMenuItem
                    key={course.id}
                    onClick={() => setSelectedCourse(course)}
                    className={`flex items-center justify-between py-1 cursor-pointer mb-0.5 ${
                      isSelected
                        ? "font-semibold bg-popover-foreground/20 text-popover-foreground"
                        : "font-normal text-popover-foreground"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm">{course.name}</span>
                    </div>
                    {isSelected && <Check className="h-4 w-4 shrink-0 ml-2" />}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AssignmentsTab courseId={selectedCourse.id} isLecturer={isLecturer} />
    </div>
  );
};

export default AssignmentsPage;
