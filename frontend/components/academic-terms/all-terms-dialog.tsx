"use client";

import { useState } from "react";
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
import {
  CalendarDays,
  Search,
  Check,
  Pencil,
  Trash2,
  Plus,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import type { AcademicTerm } from "@marker/shared";

interface ExtendedTerm extends AcademicTerm {
  courseOfferingsCount?: number;
  status?: "current" | "upcoming" | "past";
}

interface AllTermsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  terms: ExtendedTerm[];
  selectedTermId: string | null;
  onSelectTerm: (term: AcademicTerm) => void;
  onEditTerm: (term: AcademicTerm) => void;
  onDeleteTerm: (term: AcademicTerm) => void;
}

export function AllTermsDialog({
  open,
  onOpenChange,
  terms,
  selectedTermId,
  onSelectTerm,
  onEditTerm,
  onDeleteTerm,
}: AllTermsDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const getTermStatus = (
    term: AcademicTerm,
  ): { label: string; color: string } => {
    const now = new Date();
    const start = new Date(term.startDate);
    const end = new Date(term.endDate);

    if (now >= start && now <= end) {
      return {
        label: "Current Active",
        color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
      };
    }
    if (now < start) {
      return {
        label: "Upcoming",
        color: "bg-blue-500/15 text-blue-400 border-blue-500/30",
      };
    }
    return {
      label: "Past / Concluded",
      color: "bg-muted text-muted-foreground border-border",
    };
  };

  const filteredTerms = terms.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <ResponsiveDialogHeader className="px-2 pt-2 shrink-0">
          <div className="flex items-center justify-between">
            <ResponsiveDialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              All Academic Terms
            </ResponsiveDialogTitle>
          </div>
          <ResponsiveDialogDescription>
            Browse, manage, or switch between all academic semesters and
            sessions.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <div className="px-2 mt-2 space-y-3 flex flex-col flex-1 overflow-hidden">
          {/* Search bar */}
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search academic terms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-9 text-xs focus-visible:ring-0"
            />
          </div>

          {/* List of terms */}
          <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1 pr-1">
            {filteredTerms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-xs">
                No academic terms match your search.
              </div>
            ) : (
              filteredTerms.map((term) => {
                const isSelected = selectedTermId === term.id;
                const status = getTermStatus(term);

                return (
                  <div
                    key={term.id}
                    className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? "border-primary bg-primary/5 shadow-xs"
                        : "border-border/70 hover:border-border hover:bg-muted/30 bg-card"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">
                          {term.name}
                        </span>
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${status.color}`}
                        >
                          {status.label}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary text-primary-foreground flex items-center gap-1">
                            <Check className="h-3 w-3" /> Selected View
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-popover-foreground/70">
                        {formatDate(term.startDate)} —{" "}
                        {formatDate(term.endDate)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditTerm(term)}
                        className="h-8 w-8 p-0 text-popover-foreground/70 hover:text-popover hover:bg-popover-foreground/70"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="sr-only">Edit term</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteTerm(term)}
                        className="h-8 w-8 p-0 text-destructive/80 hover:text-destructive hover:bg-destructive/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="sr-only">Delete term</span>
                      </Button>
                      <Button
                        size="sm"
                        variant={isSelected ? "secondary" : "default"}
                        onClick={() => {
                          onSelectTerm(term);
                          onOpenChange(false);
                        }}
                        className="text-xs h-8 gap-1.5"
                      >
                        {isSelected ? "Active View" : "View Offerings"}
                        {!isSelected && <ArrowRight className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <ResponsiveDialogFooter className="mt-4 pt-2 border-t border-border shrink-0">
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
