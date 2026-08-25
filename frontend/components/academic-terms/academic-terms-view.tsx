"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CalendarDays, Plus, Layers, ShieldAlert, Loader2 } from "lucide-react";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { TermHeroCard } from "./term-hero-card";
import { CourseOfferingsTable } from "./course-offerings-table";
import { TermFormDialog } from "./term-form-dialog";
import { CourseOfferingDialog } from "./course-offering-dialog/course-offering-dialog";
import { AllTermsDialog } from "./all-terms-dialog";
import {
  ManageEnrollmentsDialog,
  type EnrollmentTab,
} from "./manage-enrollments-dialog";
import { useAuth } from "@/context/auth-context";
import { toast } from "@/components/ui/toast";
import {
  useCourseOfferings,
  useDeleteCourseOffering,
} from "@/hooks/use-course-offerings";
import {
  useAcademicTerms,
  useDeleteAcademicTerm,
} from "@/hooks/use-academic-terms";
import { useDebounce } from "@/hooks/use-debounce";
import type { AcademicTerm, CourseOffering } from "@marker/shared";

type ActiveDialog =
  | { type: "term-form"; term: AcademicTerm | null }
  | { type: "term-delete"; term: AcademicTerm }
  | { type: "offering-form"; offering: CourseOffering | null }
  | { type: "offering-delete"; offering: CourseOffering }
  | { type: "all-terms" }
  | { type: "enrollments"; offering: CourseOffering; tab: EnrollmentTab }
  | null;

export function AcademicTermsView() {
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: termsResponse, isLoading: isLoadingTerms } = useAcademicTerms(
    1,
    50,
  );
  const deleteTermMutation = useDeleteAcademicTerm();
  const debouncedSearch = useDebounce(searchQuery, 300);

  const terms = termsResponse?.data ?? [];
  const selectedTerm =
    terms.find((t) => t.id === selectedTermId) ?? terms[0] ?? null;

  const { data: offeringsResponse, isLoading: isLoadingOfferings } =
    useCourseOfferings(selectedTerm?.id, 1, 50, debouncedSearch);
  const deleteOfferingMutation = useDeleteCourseOffering();
  const currentOfferings = offeringsResponse?.data ?? [];

  useEffect(() => {
    if (terms.length > 0) {
      if (!selectedTermId || !terms.some((t) => t.id === selectedTermId)) {
        const now = new Date();
        const activeTerm = terms.find((t) => {
          const start = new Date(t.startDate);
          const end = new Date(t.endDate);
          return now >= start && now <= end;
        });
        setSelectedTermId(activeTerm ? activeTerm.id : terms[0].id);
      }
    } else {
      setSelectedTermId(null);
    }
  }, [terms, selectedTermId]);

  const uniqueLecturers = new Set(currentOfferings.map((o) => o.lecturerId))
    .size;
  const isCurrentActiveTerm = Boolean(
    selectedTerm &&
    new Date() >= new Date(selectedTerm.startDate) &&
    new Date() <= new Date(selectedTerm.endDate),
  );

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-112.5 p-6 text-center max-w-md mx-auto">
        <div className="p-4 rounded-full bg-destructive/10 text-destructive mb-4">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold tracking-tight">Access Denied</h2>
        <p className="text-sm text-muted-foreground mt-2">
          Only administrators have permission to manage academic terms and
          course offerings.
        </p>
      </div>
    );
  }

  const handleConfirmDeleteTerm = async () => {
    if (activeDialog?.type !== "term-delete") return;
    const { term } = activeDialog;
    try {
      await deleteTermMutation.mutateAsync(term.id);
      setActiveDialog(null);
      toast.add({ title: "Academic term deleted", type: "success" });
    } catch (err: any) {
      toast.add({
        title:
          err.response?.data?.error ||
          err.message ||
          "Failed to delete academic term.",
        type: "error",
      });
    }
  };

  const handleConfirmDeleteOffering = async () => {
    if (activeDialog?.type !== "offering-delete") return;
    const { offering } = activeDialog;
    try {
      await deleteOfferingMutation.mutateAsync(offering.id);
      setActiveDialog(null);
      toast.add({
        title: "Course removed from term successfully",
        type: "success",
      });
    } catch (err: any) {
      toast.add({
        title:
          err.response?.data?.error ||
          err.message ||
          "Failed to remove course from term.",
        type: "error",
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 p-1 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-sidebar">
            Academic Terms & Course Offerings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage academic sessions, activate terms, and assign courses to
            instructors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setActiveDialog({ type: "all-terms" })}
            disabled={isLoadingTerms || terms.length === 0}
            className="bg-sidebar text-sidebar-foreground hover:bg-sidebar/70 disabled:opacity-50 cursor-pointer"
          >
            <Layers className="h-4 w-4 mr-2" />
            All Terms ({terms.length})
          </Button>

          <Button
            onClick={() => setActiveDialog({ type: "term-form", term: null })}
            className="cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Term
          </Button>
        </div>
      </div>

      {isLoadingTerms ? (
        <div className="rounded-2xl border border-border/80 bg-card p-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
          <span className="text-sm text-muted-foreground">
            Loading academic terms...
          </span>
        </div>
      ) : terms.length === 0 ? (
        <div className="rounded-2xl bg-card p-12 text-center space-y-3">
          <CalendarDays className="h-12 w-12 mx-auto text-popover-foreground/50" />
          <h3 className="text-lg font-bold text-popover-foreground">
            No Academic Terms Found
          </h3>
          <p className="text-xs text-popover-foreground/70 max-w-md mx-auto">
            Get started by creating your institution&apos;s first academic
            semester or term. You can then assign courses and enroll students.
          </p>
          <Button
            onClick={() => setActiveDialog({ type: "term-form", term: null })}
            className="mt-2"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create First Academic Term
          </Button>
        </div>
      ) : selectedTerm ? (
        <>
          <TermHeroCard
            term={selectedTerm}
            allTerms={terms}
            isCurrentActiveTerm={isCurrentActiveTerm}
            coursesCount={currentOfferings.length}
            totalEnrollments={currentOfferings.reduce(
              (acc, o) => acc + (o.enrollmentsCount || 0),
              0,
            )}
            facultyCount={uniqueLecturers}
            onSelectTerm={setSelectedTermId}
            onEditTerm={(term) => setActiveDialog({ type: "term-form", term })}
            onViewAllTerms={() => setActiveDialog({ type: "all-terms" })}
          />
          <CourseOfferingsTable
            termName={selectedTerm.name}
            offerings={currentOfferings}
            isLoading={isLoadingOfferings}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onAddOffering={() =>
              setActiveDialog({ type: "offering-form", offering: null })
            }
            onEditOffering={(offering) =>
              setActiveDialog({ type: "offering-form", offering })
            }
            onDeleteOffering={(offering) =>
              setActiveDialog({ type: "offering-delete", offering })
            }
            onOpenEnrollments={(offering, tab) =>
              setActiveDialog({
                type: "enrollments",
                offering,
                tab: tab ?? "enrolled",
              })
            }
          />
        </>
      ) : null}

      <ManageEnrollmentsDialog
        key={
          activeDialog?.type === "enrollments"
            ? activeDialog.offering.id
            : "enrollment-dialog"
        }
        open={activeDialog?.type === "enrollments"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        offering={
          activeDialog?.type === "enrollments" ? activeDialog.offering : null
        }
        termName={selectedTerm?.name || ""}
        initialTab={
          activeDialog?.type === "enrollments" ? activeDialog.tab : "enrolled"
        }
      />
      <DeleteDialog
        open={activeDialog?.type === "offering-delete"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        title="Remove Course Offering"
        confirmLabel="Remove Course"
        description={
          <>
            Are you sure you want to remove{" "}
            <span className="font-semibold text-popover-foreground">
              {activeDialog?.type === "offering-delete"
                ? `${activeDialog.offering.course.code} - ${activeDialog.offering.course.name}`
                : "this course"}
            </span>{" "}
            from {selectedTerm?.name}? Students enrolled in this course for this
            term will no longer have access.
          </>
        }
        onConfirm={handleConfirmDeleteOffering}
      />
      <DeleteDialog
        open={activeDialog?.type === "term-delete"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        title="Delete Academic Term"
        confirmLabel="Delete Term"
        description={
          <>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-popover-foreground">
              {activeDialog?.type === "term-delete"
                ? activeDialog.term.name
                : "this term"}
            </span>
            ? This action cannot be undone and will remove all course offerings
            and records associated with this term.
          </>
        }
        onConfirm={handleConfirmDeleteTerm}
      />

      <TermFormDialog
        key={
          activeDialog?.type === "term-form"
            ? (activeDialog.term?.id ?? "new-term")
            : "term-form"
        }
        open={activeDialog?.type === "term-form"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        term={activeDialog?.type === "term-form" ? activeDialog.term : null}
        editMode={activeDialog?.type === "term-form" && !!activeDialog.term}
        onSuccess={(id) => setSelectedTermId(id)}
      />
      <CourseOfferingDialog
        key={
          activeDialog?.type === "offering-form"
            ? (activeDialog.offering?.id ?? "new-offering")
            : "offering-form"
        }
        open={activeDialog?.type === "offering-form"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        termId={selectedTerm?.id || ""}
        termName={selectedTerm?.name || ""}
        offering={
          activeDialog?.type === "offering-form" ? activeDialog.offering : null
        }
        editMode={
          activeDialog?.type === "offering-form" && !!activeDialog.offering
        }
      />
      <AllTermsDialog
        open={activeDialog?.type === "all-terms"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        terms={terms}
        selectedTermId={selectedTerm?.id || null}
        onSelectTerm={(t) => setSelectedTermId(t.id)}
        onEditTerm={(t) => setActiveDialog({ type: "term-form", term: t })}
        onDeleteTerm={(t) => setActiveDialog({ type: "term-delete", term: t })}
      />
    </div>
  );
}
