"use client";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  Users,
  UserPlus,
  UserCheck,
  GraduationCap,
  Loader2,
} from "lucide-react";
import type { CourseOffering } from "@marker/shared";
import type { EnrollmentTab } from "./manage-enrollments-dialog";

interface CourseOfferingsTableProps {
  termName: string;
  offerings: CourseOffering[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddOffering: () => void;
  onEditOffering: (offering: CourseOffering) => void;
  onDeleteOffering: (offering: CourseOffering) => void;
  onOpenEnrollments: (offering: CourseOffering, tab: EnrollmentTab) => void;
}

export function CourseOfferingsTable({
  termName,
  offerings,
  isLoading,
  searchQuery,
  onSearchChange,
  onAddOffering,
  onEditOffering,
  onDeleteOffering,
  onOpenEnrollments,
}: CourseOfferingsTableProps) {
  return (
    <div className="space-y-4 mt-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-sidebar">
            Course Offerings ({offerings.length})
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Classes running in {termName} with assigned lecturers and
            enrollments.
          </p>
        </div>

        <Button onClick={onAddOffering} className="cursor-pointer">
          <Plus className="h-4 w-4 mr-1" />
          Add Course Offering
        </Button>
      </div>

      <div className="flex items-center justify-between gap-4 bg-sidebar sm:p-2 md:p-4 rounded-xl">
        <div className="relative flex-1 sm:w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sidebar-foreground" />
          <Input
            placeholder="Search by course title, code, or lecturer..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 h-10 placeholder:text-sidebar-foreground/80 text-sidebar-foreground border-0 sm:border border-sidebar-foreground focus-visible:ring-0 focus-visible:border-sidebar-foreground text-sm md:text-base"
          />
        </div>
        <div className="text-xs text-sidebar-foreground hidden sm:block">
          Showing: <span className="font-semibold">{offerings.length}</span>{" "}
          offerings
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">
        <Table className="text-xs md:text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="w-28 md:pl-4">Course Code</TableHead>
              <TableHead className="w-64">Course Title</TableHead>
              <TableHead className="w-64">Assigned Lecturer</TableHead>
              <TableHead className="w-36">Enrollments</TableHead>
              <TableHead className="text-right w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-32 text-center text-muted-foreground"
                >
                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                  Loading course offerings...
                </TableCell>
              </TableRow>
            ) : offerings.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-40 text-center text-sidebar-foreground/70"
                >
                  {searchQuery ? (
                    <div>
                      <p className="font-semibold">
                        No matching course offerings
                      </p>
                      <p className="text-xs text-popover-foreground/70 mt-1">
                        Try searching for a different course code or lecturer
                        name.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4">
                      <BookOpen className="h-8 w-8 text-muted-foreground/50 mb-2" />
                      <p className="font-semibold text-sm">
                        No courses offered in {termName} yet
                      </p>
                      <p className="text-xs text-popover-foreground/70 mt-1 max-w-sm">
                        Assign courses from your master catalog to this academic
                        term and designate faculty instructors.
                      </p>
                      <Button
                        size="sm"
                        onClick={onAddOffering}
                        className="mt-4 gap-1.5 text-xs cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add First Course Offering
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              offerings.map((offering) => (
                <TableRow key={offering.id} className="group">
                  <TableCell className="font-mono md:pl-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-muted text-foreground">
                      {offering.course.code}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sidebar-foreground">
                        {offering.course.name}
                      </span>
                      {offering.course.description && (
                        <span className="text-[11px] text-popover-foreground/70 truncate max-w-xs">
                          {offering.course.description}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {offering.lecturer ? (
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-full bg-card-foreground/10 text-card-foreground flex items-center justify-center text-xs font-bold shrink-0">
                          {offering.lecturer.firstName[0]}
                          {offering.lecturer.lastName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">
                            {offering.lecturer.firstName}{" "}
                            {offering.lecturer.lastName}
                          </p>
                          <p className="text-[10px] text-popover-foreground/70 truncate font-mono">
                            {offering.lecturer.email}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs italic text-destructive flex items-center gap-1">
                        <GraduationCap className="h-3.5 w-3.5" /> Unassigned
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => onOpenEnrollments(offering, "enrolled")}
                      className="flex items-center gap-1.5 text-xs hover:underline cursor-pointer group/enr"
                    >
                      <Users className="h-3.5 w-3.5 text-popover-foreground/70 group-hover/enr:text-primary transition-colors" />
                      <span className="font-semibold">
                        {offering.enrollmentsCount || 0}
                      </span>
                      <span className="text-popover-foreground/70 text-[11px]">
                        students
                      </span>
                    </button>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-sidebar-foreground hover:bg-sidebar-foreground/15 cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem
                          onClick={() =>
                            onOpenEnrollments(offering, "enrolled")
                          }
                          className="cursor-pointer"
                        >
                          <Users className="h-4 w-4 mr-2" />
                          Manage Enrollments
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onEditOffering(offering)}
                          className="cursor-pointer"
                        >
                          <Pencil className="h-4 w-4 mr-2" />
                          Change Lecturer / Edit
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => onDeleteOffering(offering)}
                          className="cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove from Term
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="hidden md:flex items-center justify-between px-4 py-3 border-t border-sidebar-foreground/40 bg-sidebar text-xs text-sidebar-foreground">
          <div>
            Active term: <span className="font-semibold">{termName}</span>
          </div>
          <div>
            Total <span className="font-semibold">{offerings.length}</span>{" "}
            course offerings
          </div>
        </div>
      </div>
    </div>
  );
}
