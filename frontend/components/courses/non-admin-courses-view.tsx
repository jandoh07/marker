"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BookOpen,
  Calendar,
  ChevronDown,
  Check,
  FileText,
  CheckSquare,
  HelpCircle,
  GraduationCap,
  ArrowRight,
} from "lucide-react";

import { useEffect } from "react";
import { useAcademicTerms, useCurrentAcademicTerm } from "@/hooks/use-academic-terms";
import { useCourseOfferings } from "@/hooks/use-course-offerings";
import { Loader2 } from "lucide-react";

export function NonAdminCoursesView() {
  const { user } = useAuth();
  const isLecturer = user?.role === "LECTURER";
  const { data: termsData } = useAcademicTerms(1, 100);
  const terms = termsData?.data || [];
  
  const { data: currentTerm } = useCurrentAcademicTerm();
  
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedTermId) {
      if (currentTerm) {
        setSelectedTermId(currentTerm.id);
      } else if (terms.length > 0) {
        setSelectedTermId(terms[0].id);
      }
    }
  }, [currentTerm, terms, selectedTermId]);

  const { data: offeringsData, isLoading } = useCourseOfferings(selectedTermId);
  const coursesInSelectedTerm = offeringsData?.data || [];

  const activeTermObj = terms.find((t) => t.id === selectedTermId);
  const isCurrentTerm = activeTermObj?.id === currentTerm?.id;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            My Courses
          </h1>
          <p className="text-sm text-foreground/70 mt-1">
            {isLecturer
              ? "Access your assigned course offerings, assessments, and teaching materials."
              : "Access your active coursework, lecture materials, assignments, and quizzes."}
          </p>
        </div>

        {/* Academic Term Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  className="h-10 px-3.5 gap-2 font-medium bg-card text-card-foreground hover:bg-card/80 aria-expanded:bg-card shadow-xs border-border/80 cursor-pointer"
                >
                  <Calendar className="h-4 w-4 text-primary shrink-0" />
                  <span className="truncate max-w-50 sm:max-w-none text-sm text-card-foreground">
                    {activeTermObj?.name || "Select Term"}
                  </span>
                  {isCurrentTerm && (
                    <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary uppercase tracking-wide">
                      Active
                    </span>
                  )}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60 ml-1 shrink-0" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-64">
              <div className="px-2 py-1.5 text-xs font-semibold text-popover-foreground/70 uppercase tracking-wider">
                Switch Academic Term
              </div>
              <DropdownMenuSeparator />
              {terms.map((term) => {
                const isSelected = selectedTermId === term.id;
                const isCurrent = term.id === currentTerm?.id;
                return (
                  <DropdownMenuItem
                    key={term.id}
                    onClick={() => setSelectedTermId(term.id)}
                    className="flex items-center justify-between py-2 cursor-pointer text-popover-foreground"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span
                        className={`text-sm ${
                          isSelected
                            ? "font-semibold text-primary"
                            : "font-normal text-popover-foreground"
                        }`}
                      >
                        {term.name}
                      </span>
                      {isCurrent && (
                        <span className="text-[11px] text-popover-foreground/60">
                          Current Academic Period
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-primary shrink-0 ml-2" />
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Courses Cards Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : coursesInSelectedTerm.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-border bg-card/60 my-6">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <BookOpen className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-base font-semibold text-card-foreground">
            No courses found
          </h3>
          <p className="text-sm text-card-foreground/70 mt-1 max-w-sm">
            You do not have any courses assigned or enrolled for{" "}
            <span className="font-medium text-card-foreground">
              {activeTermObj?.name || "this term"}
            </span>
            .
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coursesInSelectedTerm.map((offering) => (
            <div
              key={offering.id}
              className="group flex flex-col justify-between rounded-xl border border-border/80 bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200 overflow-hidden relative"
            >
              {/* Card Main Content */}
              <div className="p-5 flex flex-col flex-1">
                {/* Top Badge & Lecturer Row */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20">
                    {offering.course.code}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-card-foreground/70 font-medium">
                    <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate max-w-37.5">
                      {offering.lecturer
                        ? `Dr. ${offering.lecturer.firstName} ${offering.lecturer.lastName}`
                        : "Assigned Lecturer"}
                    </span>
                  </div>
                </div>

                {/* Course Title & Description */}
                <Link
                  href={`/courses/${offering.id}`}
                  className="block group/title focus:outline-none"
                >
                  <h3 className="text-lg font-bold text-card-foreground group-hover/title:text-primary transition-colors leading-snug">
                    {offering.course.name}
                  </h3>
                </Link>

                <p className="text-xs text-card-foreground/70 line-clamp-2 mt-2 leading-relaxed flex-1">
                  {offering.course.description ||
                    "No description provided for this course."}
                </p>

                {/* Quick Action Navigation Buttons (Resources, Assignments, Quizzes) */}
                <div className="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-border/60">
                  <Link
                    href={`/courses/${offering.id}?tab=resources`}
                    className="flex flex-col items-center justify-center p-2 rounded-lg bg-card-foreground/4 hover:bg-primary/10 text-card-foreground hover:text-primary border border-border/60 hover:border-primary/30 transition-colors text-center group/btn"
                  >
                    <div className="flex items-center gap-1 text-xs font-semibold">
                      <FileText className="h-3.5 w-3.5 text-card-foreground/70 group-hover/btn:text-primary transition-colors" />
                      <span>0</span>
                    </div>
                    <span className="text-[10px] text-card-foreground/60 group-hover/btn:text-primary mt-0.5">
                      Resources
                    </span>
                  </Link>

                  <Link
                    href={`/courses/${offering.id}?tab=assignments`}
                    className="flex flex-col items-center justify-center p-2 rounded-lg bg-card-foreground/4 hover:bg-primary/10 text-card-foreground hover:text-primary border border-border/60 hover:border-primary/30 transition-colors text-center group/btn"
                  >
                    <div className="flex items-center gap-1 text-xs font-semibold">
                      <CheckSquare className="h-3.5 w-3.5 text-card-foreground/70 group-hover/btn:text-primary transition-colors" />
                      <span>0</span>
                    </div>
                    <span className="text-[10px] text-card-foreground/60 group-hover/btn:text-primary mt-0.5">
                      Assignments
                    </span>
                  </Link>

                  <Link
                    href={`/courses/${offering.id}?tab=quizzes`}
                    className="flex flex-col items-center justify-center p-2 rounded-lg bg-card-foreground/4 hover:bg-primary/10 text-card-foreground hover:text-primary border border-border/60 hover:border-primary/30 transition-colors text-center group/btn"
                  >
                    <div className="flex items-center gap-1 text-xs font-semibold">
                      <HelpCircle className="h-3.5 w-3.5 text-card-foreground/70 group-hover/btn:text-primary transition-colors" />
                      <span>0</span>
                    </div>
                    <span className="text-[10px] text-card-foreground/60 group-hover/btn:text-primary mt-0.5">
                      Quizzes
                    </span>
                  </Link>
                </div>
              </div>

              {/* Bottom Enter Course Footer */}
              <div className="px-5 py-3 border-t border-border/60 bg-card-foreground/2 flex items-center justify-between text-xs font-medium">
                <span className="text-card-foreground/60">
                  {isLecturer
                    ? `${offering.enrollmentsCount ?? 0} Students enrolled`
                    : "Course overview"}
                </span>
                <Link
                  href={`/courses/${offering.id}`}
                  className="inline-flex items-center gap-1 text-primary hover:text-primary/80 font-semibold group/link"
                >
                  <span>Enter Course</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
