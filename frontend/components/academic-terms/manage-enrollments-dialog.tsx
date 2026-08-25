"use client";

import { useEffect, useState } from "react";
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
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useEnrollments,
  useEligibleStudents,
  useEnrollStudent,
  useEnrollBulk,
  useUnenrollStudent,
} from "@/hooks/use-enrollments";
import { toast } from "@/components/ui/toast";
import {
  Users,
  UserPlus,
  Search,
  Trash2,
  Check,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { CourseOffering, Enrollment } from "@marker/shared";

export type EnrollmentTab = "enrolled" | "add";

interface ManageEnrollmentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offering: CourseOffering | null;
  termName: string;
  initialTab?: EnrollmentTab;
}

const PAGE_SIZE = 20;

export function ManageEnrollmentsDialog({
  open,
  onOpenChange,
  offering,
  termName,
  initialTab = "enrolled",
}: ManageEnrollmentsDialogProps) {
  const [activeTab, setActiveTab] = useState<EnrollmentTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);

  const [enrolledPage, setEnrolledPage] = useState(1);
  const [eligiblePage, setEligiblePage] = useState(1);

  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [studentToUnenroll, setStudentToUnenroll] = useState<Enrollment | null>(
    null,
  );

  useEffect(() => {
    setEnrolledPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    setEligiblePage(1);
  }, [debouncedSearch]);

  const offeringId = offering?.id ?? "";

  const { data: enrolledResponse, isLoading: isLoadingEnrolled } =
    useEnrollments(
      offeringId,
      enrolledPage,
      PAGE_SIZE,
      activeTab === "enrolled" ? debouncedSearch : "",
    );

  const { data: eligibleResponse, isLoading: isLoadingEligible } =
    useEligibleStudents(
      offeringId,
      eligiblePage,
      PAGE_SIZE,
      activeTab === "add" ? debouncedSearch : "",
    );

  const enrollStudent = useEnrollStudent(offeringId);
  const enrollBulk = useEnrollBulk(offeringId);
  const unenrollStudent = useUnenrollStudent(offeringId);

  const enrolledStudents = enrolledResponse?.data ?? [];
  const enrolledTotalPages = enrolledResponse?.pagination?.totalPages ?? 1;
  const enrolledTotal = enrolledResponse?.pagination?.total ?? 0;

  const eligibleStudents = eligibleResponse?.data ?? [];
  const eligibleTotalPages = eligibleResponse?.pagination?.totalPages ?? 1;

  const handleSwitchTab = (tab: EnrollmentTab) => {
    setActiveTab(tab);
    setSearchQuery("");
    setSelectedStudentIds([]);
  };

  const handleSelectAll = () => {
    setSelectedStudentIds(
      selectedStudentIds.length === eligibleStudents.length
        ? []
        : eligibleStudents.map((s) => s.id),
    );
  };

  const handleEnrollSingle = async (studentId: string) => {
    try {
      await enrollStudent.mutateAsync({ studentId });
      toast.add({ title: "Student enrolled successfully", type: "success" });
    } catch (err: any) {
      toast.add({
        title:
          err.response?.data?.error ||
          err.message ||
          "Failed to enroll student.",
        type: "error",
      });
    }
  };

  const handleEnrollBulk = async () => {
    if (selectedStudentIds.length === 0) return;
    try {
      const result = await enrollBulk.mutateAsync({
        studentIds: selectedStudentIds,
      });
      toast.add({
        title: `${result.enrolled} student(s) enrolled${result.skipped > 0 ? `, ${result.skipped} skipped` : ""}.`,
        type: "success",
      });
      setSelectedStudentIds([]);
      handleSwitchTab("enrolled");
    } catch (err: any) {
      toast.add({
        title:
          err.response?.data?.error ||
          err.message ||
          "Failed to enroll students.",
        type: "error",
      });
    }
  };

  const handleConfirmUnenroll = async () => {
    if (!studentToUnenroll) return;
    await unenrollStudent.mutateAsync(studentToUnenroll.id);
    toast.add({ title: "Student unenrolled successfully", type: "success" });
    setStudentToUnenroll(null);
  };

  if (!offering) return null;

  return (
    <>
      <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
        <ResponsiveDialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
          <ResponsiveDialogHeader className="px-2 pt-2 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-mono px-2 py-0.5 rounded-md bg-muted text-foreground text-xs font-bold shrink-0">
                {offering.course.code}
              </span>
              <ResponsiveDialogTitle className="truncate">
                {offering.course.name}
              </ResponsiveDialogTitle>
            </div>
            <ResponsiveDialogDescription className="truncate">
              {termName} • Instructor:{" "}
              {offering.lecturer
                ? `${offering.lecturer.firstName} ${offering.lecturer.lastName}`
                : "Unassigned"}
            </ResponsiveDialogDescription>
          </ResponsiveDialogHeader>

          {/* Tab bar */}
          <div className="px-2 mt-2 shrink-0">
            <div className="flex items-center gap-1.5 border-b border-border pb-2 overflow-x-auto custom-scrollbar text-xs">
              <button
                type="button"
                onClick={() => handleSwitchTab("enrolled")}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "enrolled"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "bg-muted/40 hover:bg-muted/70 text-foreground/80"
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Enrolled ({enrolledTotal})
              </button>

              <button
                type="button"
                onClick={() => handleSwitchTab("add")}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "add"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "bg-muted/40 hover:bg-muted/70 text-foreground/80"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add Student
              </button>

              {/* Bulk import tab — commented out until backend CSV endpoint is ready
              <button
                type="button"
                onClick={() => handleSwitchTab("bulk")}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "bulk"
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "bg-muted/40 hover:bg-muted/70 text-foreground/80"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                Bulk Import
              </button> */}
            </div>
          </div>

          {/* Search bar */}
          <div className="px-2 mt-3 shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder={
                  activeTab === "enrolled"
                    ? "Search enrolled students by name, ID, or email..."
                    : "Search students to enroll..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-xs"
              />
            </div>
          </div>

          {/* Tab: Enrolled */}
          {activeTab === "enrolled" && (
            <div className="px-2 mt-2 flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 min-h-50">
                {isLoadingEnrolled ? (
                  <div className="flex items-center justify-center py-10 text-muted-foreground text-xs gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading enrolled students...
                  </div>
                ) : enrolledStudents.length === 0 ? (
                  <div className="text-center py-10 text-xs space-y-2">
                    <Users className="h-8 w-8 mx-auto text-popover-foreground/50" />
                    <p className="font-semibold text-sm text-popover-foreground/70">
                      {debouncedSearch
                        ? "No enrolled students match your search."
                        : "No students enrolled in this course yet."}
                    </p>
                    {!debouncedSearch && (
                      <Button
                        size="sm"
                        onClick={() => handleSwitchTab("add")}
                        className="text-xs gap-1.5 mt-2"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Enroll Students Now
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {enrolledStudents.map((enrollment) => (
                      <div
                        key={enrollment.id}
                        className="p-2.5 rounded-xl border border-border bg-card flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-7 w-7 rounded-full bg-muted text-foreground flex items-center justify-center text-xs font-bold shrink-0">
                            {enrollment.user.firstName[0]}
                            {enrollment.user.lastName[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold truncate">
                              {enrollment.user.firstName}{" "}
                              {enrollment.user.lastName}
                            </p>
                            <p className="text-[11px] text-popover-foreground/70 truncate font-mono">
                              {enrollment.user.schoolId
                                ? `${enrollment.user.schoolId} • `
                                : ""}
                              {enrollment.user.email}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setStudentToUnenroll(enrollment)}
                          className="h-8 px-2.5 text-xs text-white bg-destructive/70 hover:bg-destructive hover:text-white shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" />
                          Unenroll
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Enrolled pagination */}
              {enrolledTotalPages > 1 && (
                <div className="flex items-center justify-between text-xs text-popover-foreground/70 pt-2 border-t border-border shrink-0">
                  <span>
                    Page {enrolledPage} of {enrolledTotalPages}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={enrolledPage <= 1}
                      onClick={() => setEnrolledPage((p) => Math.max(1, p - 1))}
                      className="h-7 w-7 p-0 text-foreground cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={enrolledPage >= enrolledTotalPages}
                      onClick={() =>
                        setEnrolledPage((p) =>
                          Math.min(enrolledTotalPages, p + 1),
                        )
                      }
                      className="h-7 w-7 p-0 text-foreground cursor-pointer"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab: Add Student */}
          {activeTab === "add" && (
            <div className="px-2 mt-2 flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 min-h-50">
                {isLoadingEligible ? (
                  <div className="flex items-center justify-center py-10 text-muted-foreground text-xs gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading students...
                  </div>
                ) : eligibleStudents.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground text-xs space-y-2">
                    <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-500/70" />
                    <p className="font-semibold text-sm">
                      {debouncedSearch
                        ? "No matching unenrolled students found."
                        : "All registered students are already enrolled!"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {eligibleStudents.map((student) => (
                      <div
                        key={student.id}
                        className="p-2.5 rounded-xl border border-border bg-card flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-7 w-7 rounded-full bg-muted text-foreground flex items-center justify-center text-xs font-bold shrink-0">
                            {student.firstName[0]}
                            {student.lastName[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold truncate">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-[11px] text-popover-foreground/70 truncate font-mono">
                              {student.schoolId ? `${student.schoolId} • ` : ""}
                              {student.email}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          className="h-8 px-3 text-xs gap-1 shrink-0"
                          disabled={enrollStudent.isPending}
                          onClick={() => handleEnrollSingle(student.id)}
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Enroll
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Eligible pagination + select-all — pinned below the list */}
              <div className="shrink-0 pt-2 border-t border-border space-y-2">
                {eligibleTotalPages > 1 && (
                  <div className="flex items-center justify-between text-xs text-popover-foreground/70">
                    <span>
                      Page {eligiblePage} of {eligibleTotalPages}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={eligiblePage <= 1}
                        onClick={() =>
                          setEligiblePage((p) => Math.max(1, p - 1))
                        }
                        className="h-7 w-7 p-0 text-foreground cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={eligiblePage >= eligibleTotalPages}
                        onClick={() =>
                          setEligiblePage((p) =>
                            Math.min(eligibleTotalPages, p + 1),
                          )
                        }
                        className="h-7 w-7 p-0 text-foreground cursor-pointer"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )}

                {eligibleStudents.length > 0 && (
                  <div className="flex items-center justify-between text-xs text-popover-foreground/70">
                    <span>{selectedStudentIds.length} selected</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSelectAll}
                        className="h-7 text-xs px-2"
                      >
                        {selectedStudentIds.length === eligibleStudents.length
                          ? "Deselect All"
                          : "Select All"}
                      </Button>
                      {selectedStudentIds.length > 0 && (
                        <Button
                          size="sm"
                          onClick={handleEnrollBulk}
                          disabled={enrollBulk.isPending}
                          className="h-7 text-xs"
                        >
                          {enrollBulk.isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Check className="h-3 w-3 mr-1" />
                          )}
                          Enroll Selected ({selectedStudentIds.length})
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Bulk Import (CSV) — commented out until backend CSV endpoint is ready */}
          {/* {activeTab === "bulk" && (
            <div className="px-2 mt-2 flex-1 flex flex-col items-center justify-center gap-4 text-center">
              <div className="p-4 rounded-full bg-muted/60">
                <Upload className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-sm">Bulk Enroll via CSV</p>
                <p className="text-xs text-popover-foreground/70 mt-1 max-w-xs">
                  Upload a CSV file with student IDs or email addresses to
                  enroll multiple students at once.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled
                className="gap-1.5 text-foreground"
              >
                <Upload className="h-3.5 w-3.5" />
                Choose CSV File
                <span className="ml-1 text-[10px] text-muted-foreground">
                  (coming soon)
                </span>
              </Button>
            </div>
          )} */}

          <ResponsiveDialogFooter className="mt-4 pt-2 border-t border-border shrink-0 flex flex-row items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-foreground"
            >
              Close
            </Button>
            {activeTab !== "enrolled" && (
              <Button size="sm" onClick={() => handleSwitchTab("enrolled")}>
                View Enrolled ({enrolledTotal})
              </Button>
            )}
          </ResponsiveDialogFooter>
        </ResponsiveDialogContent>
      </ResponsiveDialog>

      <DeleteDialog
        open={!!studentToUnenroll}
        onOpenChange={(open) => !open && setStudentToUnenroll(null)}
        title="Unenroll Student"
        confirmLabel="Unenroll Student"
        description={
          <>
            Are you sure you want to unenroll{" "}
            <span className="font-semibold text-popover-foreground">
              {studentToUnenroll?.user.firstName}{" "}
              {studentToUnenroll?.user.lastName}
            </span>{" "}
            from {offering.course.code} ({offering.course.name})? They will lose
            access to all course materials and submissions for this term.
          </>
        }
        onConfirm={handleConfirmUnenroll}
      />
    </>
  );
}
