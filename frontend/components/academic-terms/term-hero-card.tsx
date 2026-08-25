"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import {
  CalendarDays,
  Pencil,
  ChevronDown,
  Layers,
  Sparkles,
} from "lucide-react";
import type { AcademicTerm } from "@marker/shared";

interface TermHeroCardProps {
  term: AcademicTerm;
  allTerms: AcademicTerm[];
  isCurrentActiveTerm: boolean;
  coursesCount: number;
  totalEnrollments: number;
  facultyCount: number;
  onSelectTerm: (termId: string) => void;
  onEditTerm: (term: AcademicTerm) => void;
  onViewAllTerms: () => void;
}

export function TermHeroCard({
  term,
  allTerms,
  isCurrentActiveTerm,
  coursesCount,
  totalEnrollments,
  facultyCount,
  onSelectTerm,
  onEditTerm,
  onViewAllTerms,
}: TermHeroCardProps) {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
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

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 md:p-6 shadow-xs relative overflow-hidden">
      <div className="absolute top-1.5 right-1.5 z-20">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onEditTerm(term)}
                  className="size-5.5 p-0 rounded-lg cursor-pointer"
                >
                  <Pencil className="size-3" />
                  <span className="sr-only">Edit term</span>
                </Button>
              }
            />
            <TooltipContent side="top">Edit term</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        <div className="space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isCurrentActiveTerm
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                  : "bg-muted text-muted-foreground border-border"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isCurrentActiveTerm
                ? "Current Active Term"
                : "Selected Academic Term"}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs gap-1.5 rounded-full bg-background/50 border-border/70 hover:bg-muted/50 cursor-pointer"
                  >
                    <span>Switch Term</span>
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </Button>
                }
              />
              <DropdownMenuContent align="start" className="w-64">
                <div className="px-2 py-1.5 text-[11px] font-semibold text-popover-foreground/70">
                  Available Terms
                </div>
                {allTerms.map((t) => (
                  <DropdownMenuItem
                    key={t.id}
                    onClick={() => onSelectTerm(t.id)}
                    className={`text-xs cursor-pointer ${
                      term.id === t.id
                        ? "bg-popover-foreground/40 font-bold text-popover"
                        : ""
                    }`}
                  >
                    <CalendarDays className="h-3.5 w-3.5 mr-2" />
                    <span className="truncate">{t.name}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onViewAllTerms}
                  className="text-xs cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5 mr-2" />
                  View all terms ({allTerms.length})
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-popover-foreground">
              {term.name}
            </h2>
            <p className="text-xs text-popover-foreground/70 mt-1 flex items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5" />
              <span>
                {formatDate(term.startDate)} — {formatDate(term.endDate)}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-6">
          <div className="p-3 rounded-xl bg-popover-foreground/10 border border-border/50 text-center min-w-28">
            <p className="text-xl font-bold text-popover-foreground">
              {coursesCount}
            </p>
            <p className="text-[11px] text-popover-foreground/70 mt-0.5">
              Courses Offered
            </p>
          </div>

          <div className="p-3 rounded-xl bg-popover-foreground/10 border border-border/50 text-center min-w-28">
            <p className="text-xl font-bold text-popover-foreground">
              {totalEnrollments}
            </p>
            <p className="text-[11px] text-popover-foreground/70 mt-0.5">
              Total Enrollments
            </p>
          </div>

          <div className="p-3 rounded-xl bg-popover-foreground/10 border border-border/50 text-center min-w-28">
            <p className="text-xl font-bold text-popover-foreground">
              {facultyCount}
            </p>
            <p className="text-[11px] text-popover-foreground/70 mt-0.5">
              Lecturers
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
