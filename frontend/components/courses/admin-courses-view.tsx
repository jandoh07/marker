"use client";

import { useState } from "react";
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
  MoreVertical,
  Plus,
  Upload,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Loader2,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CourseDetailsDialog } from "./course-details-dialog";
import { CourseFormDialog, type CourseFormData } from "./course-form-dialog";
import { CourseBulkImportDialog } from "./course-bulk-import-dialog";
import { CourseMobileSpeedDial } from "./course-mobile-speed-dial";
import { useAuth } from "@/context/auth-context";
import { toast } from "@/components/ui/toast";
import type {
  Course,
  Pagination,
  CourseBulkUploadResult,
} from "@marker/shared";

interface AdminCoursesViewProps {
  data: Course[];
  pagination: Pagination;
  isLoading?: boolean;
  onPageChange?: (page: number) => void;
  onSearch?: (query: string) => void;
  onCreateCourse?: (data: CourseFormData) => Promise<void> | void;
  onUpdateCourse?: (
    id: string,
    data: Partial<CourseFormData>,
  ) => Promise<void> | void;
  onDeleteCourse?: (id: string) => Promise<void> | void;
  onBulkImport?: (
    file: File,
  ) =>
    | Promise<CourseBulkUploadResult | { data: CourseBulkUploadResult } | void>
    | CourseBulkUploadResult
    | void;
}

export function AdminCoursesView({
  data = [],
  pagination,
  isLoading = false,
  onPageChange,
  onSearch,
  onCreateCourse,
  onUpdateCourse,
  onDeleteCourse,
  onBulkImport,
}: AdminCoursesViewProps) {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formSession, setFormSession] = useState(0);

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-112.5 p-6 text-center max-w-md mx-auto">
        <div className="p-4 rounded-full bg-destructive/10 text-destructive mb-4">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold tracking-tight">Access Denied</h2>
        <p className="text-sm text-muted-foreground mt-2">
          You do not have permission to manage the master course catalog. Only
          administrators have access to this page.
        </p>
      </div>
    );
  }

  const handleOpenAdd = () => {
    setEditMode(false);
    setSelectedCourse(null);
    setFormSession((s) => s + 1);
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (course: Course) => {
    setSelectedCourse(course);
    setEditMode(true);
    setFormSession((s) => s + 1);
    setIsAddEditOpen(true);
  };

  const handleOpenDetails = (course: Course) => {
    setSelectedCourse(course);
    setIsDetailsOpen(true);
  };

  const handleSaveCourse = async (formData: CourseFormData) => {
    if (editMode && selectedCourse) {
      if (onUpdateCourse) {
        await onUpdateCourse(selectedCourse.id, formData);
      }
    } else {
      if (onCreateCourse) {
        await onCreateCourse(formData);
      }
    }
    setIsAddEditOpen(false);
    toast.add({
      title: "Course saved successfully",
      type: "success",
    });
  };

  const handleOpenDelete = (course: Course) => {
    setCourseToDelete(course);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;
    try {
      setIsDeleting(true);
      if (onDeleteCourse) {
        await onDeleteCourse(courseToDelete.id);
      }
      setIsDeleteDialogOpen(false);
      setCourseToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch?.(value);
  };

  const handleBulkImport = async (file: File) => {
    if (onBulkImport) {
      return await onBulkImport(file);
    }
  };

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

  const currentPage = pagination?.page ?? 1;
  const totalPages = pagination?.totalPages ?? 1;
  const totalItems = pagination?.total ?? data.length;
  const itemsPerPage = pagination?.limit ?? 10;

  return (
    <div className="flex flex-col gap-2 md:gap-6 p-1 md:p-8 max-w-7xl mx-auto w-full">
      <div className="hidden md:flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-sidebar">
            Courses
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your institution's course catalog, create courses, or import
            curriculum datasets.
          </p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setIsBulkUploadOpen(true)}
            className="bg-sidebar text-sidebar-foreground hover:bg-sidebar/70 hover:text-sidebar-foreground"
          >
            <Upload className="h-4 w-4 mr-2" />
            Bulk Import
          </Button>
          <Button onClick={handleOpenAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Add Course
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 bg-sidebar sm:p-2 md:p-4 rounded-xl">
        <div className="relative flex-1 sm:w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sidebar-foreground" />
          <Input
            placeholder={
              !isLoading && totalItems === 0 && !searchQuery
                ? "No courses to search..."
                : "Search by course name, code, or description..."
            }
            value={searchQuery}
            onChange={handleSearchChange}
            disabled={!isLoading && totalItems === 0 && !searchQuery}
            className="pl-9 h-10 placeholder:text-sidebar-foreground/80 text-sidebar-foreground border-0 sm:border border-sidebar-foreground focus-visible:ring-0 focus-visible:border-sidebar-foreground disabled:bg-transparent disabled:cursor-not-allowed"
          />
        </div>
        <div className="text-xs text-sidebar-foreground hidden sm:block">
          Total:{" "}
          <span className="font-semibold text-sidebar-foreground">
            {totalItems}
          </span>{" "}
          courses
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32 md:pl-4">Course Code</TableHead>
              <TableHead className="w-72">Course Name</TableHead>
              <TableHead className="hidden md:table-cell">
                Description
              </TableHead>
              <TableHead className="w-36">Date Added</TableHead>
              <TableHead className="text-right w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Loading courses...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-32 text-center text-sidebar-foreground/70"
                >
                  {searchQuery
                    ? "No courses found matching your search."
                    : "No courses added to the catalog yet."}
                </TableCell>
              </TableRow>
            ) : (
              data.map((course) => (
                <TableRow key={course.id} className="group">
                  <TableCell className="font-mono md:pl-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-muted text-foreground">
                      {course.code}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">
                    <button
                      onClick={() => handleOpenDetails(course)}
                      className="flex items-center gap-2 text-left hover:underline text-sidebar-foreground cursor-pointer transition-colors focus:outline-hidden"
                    >
                      <span className="font-semibold text-sidebar-foreground">
                        {course.name}
                      </span>
                    </button>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs text-sidebar-foreground/90 max-w-xs truncate">
                    {course.description || (
                      <span className="italic text-sidebar-foreground/50">
                        No description provided
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs">
                    {formatDate(course.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-sidebar-foreground hover:bg-sidebar-foreground/15 hover:text-sidebar-foreground aria-expanded:bg-sidebar-foreground/15 aria-expanded:text-sidebar-foreground data-popup-open:bg-sidebar-foreground/15 cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem
                          onClick={() => handleOpenDetails(course)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleOpenEdit(course)}
                        >
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit Course
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => handleOpenDelete(course)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Course
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between px-4 py-3 border-t border-sidebar-foreground/40 bg-sidebar text-xs text-sidebar-foreground">
          <div>
            Showing{" "}
            <span className="font-medium">
              {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {Math.min(currentPage * itemsPerPage, totalItems)}
            </span>{" "}
            of <span className="font-medium">{totalItems}</span> courses
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0 bg-sidebar"
              disabled={currentPage <= 1 || isLoading}
              onClick={() => onPageChange?.(Math.max(currentPage - 1, 1))}
            >
              <ChevronLeft className="size-4 text-sidebar-foreground" />
            </Button>
            <span className="px-2 font-medium">
              {currentPage} / {totalPages || 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0 bg-sidebar"
              disabled={currentPage >= totalPages || isLoading}
              onClick={() =>
                onPageChange?.(Math.min(currentPage + 1, totalPages))
              }
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-popover-foreground">
                {courseToDelete
                  ? `${courseToDelete.code} - ${courseToDelete.name}`
                  : "this course"}
              </span>
              ? This action cannot be undone and will remove the course and its
              related offerings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeleting}
              className="text-foreground"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-white"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Course"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <CourseDetailsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        course={selectedCourse}
        onEdit={handleOpenEdit}
      />
      <CourseFormDialog
        key={formSession}
        open={isAddEditOpen}
        onOpenChange={setIsAddEditOpen}
        course={selectedCourse}
        editMode={editMode}
        onSave={handleSaveCourse}
      />
      <CourseBulkImportDialog
        open={isBulkUploadOpen}
        onOpenChange={setIsBulkUploadOpen}
        onImport={handleBulkImport}
      />
      <CourseMobileSpeedDial
        onAdd={handleOpenAdd}
        onBulkImport={() => setIsBulkUploadOpen(true)}
      />
    </div>
  );
}
