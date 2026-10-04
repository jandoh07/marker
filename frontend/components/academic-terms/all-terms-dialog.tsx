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
import { CalendarDays, Search, Pencil, Trash2 } from "lucide-react";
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

  const filteredTerms = terms.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <ResponsiveDialogHeader className="px-2 pt-2 shrink-0">
          <div className="flex items-center justify-between">
            <ResponsiveDialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-card-foreground" />
              All Academic Terms
            </ResponsiveDialogTitle>
          </div>
          <ResponsiveDialogDescription className="hidden md:block">
            Browse, manage, or switch between all academic semesters and
            sessions.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <div className="px-2 mt-2 space-y-3 flex flex-col flex-1 overflow-hidden">
          <div className="relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search academic terms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-9 text-xs focus-visible:ring-0"
            />
          </div>

          <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1 pr-1">
            {filteredTerms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-xs">
                No academic terms match your search.
              </div>
            ) : (
              filteredTerms.map((term) => {
                const isSelected = selectedTermId === term.id;

                return (
                  <div
                    key={term.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      onSelectTerm(term);
                      onOpenChange(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectTerm(term);
                        onOpenChange(false);
                      }
                    }}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-xs"
                        : "border-border/70 hover:border-border hover:bg-muted/40 bg-card"
                    }`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm truncate">
                          {term.name}
                        </span>
                      </div>
                      <p className="text-xs text-popover-foreground/70">
                        {formatDate(term.startDate)} —{" "}
                        {formatDate(term.endDate)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditTerm(term);
                        }}
                        className="h-8 w-8 p-0 text-popover-foreground/70 hover:text-popover hover:bg-popover-foreground/70"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span className="sr-only">Edit term</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTerm(term);
                        }}
                        className="h-8 w-8 p-0 text-destructive/80 hover:text-destructive hover:bg-destructive/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="sr-only">Delete term</span>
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
