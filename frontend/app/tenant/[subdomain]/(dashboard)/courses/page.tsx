"use client";

import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { AdminCoursesView } from "@/components/courses/admin-courses-view";
import { NonAdminCoursesView } from "@/components/courses/non-admin-courses-view";
import {
  useCourses,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  useBulkUploadCourses,
} from "@/hooks/use-courses";
import { useDebounce } from "@/hooks/use-debounce";
import type { CourseFormData } from "@/components/courses/course-form-dialog";
import { Loader2 } from "lucide-react";

export default function CoursesPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const limit = 10;

  const isAdmin = user?.role === "ADMIN";

  const { data: response, isLoading: isCoursesLoading } = useCourses(
    page,
    limit,
    debouncedSearch,
  );

  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const bulkUploadMutation = useBulkUploadCourses();

  const handleCreateCourse = async (formData: CourseFormData) => {
    await createCourseMutation.mutateAsync({
      name: formData.name,
      code: formData.code,
      description: formData.description || undefined,
    });
  };

  const handleUpdateCourse = async (
    id: string,
    formData: Partial<CourseFormData>,
  ) => {
    await updateCourseMutation.mutateAsync({
      id,
      data: {
        name: formData.name,
        code: formData.code,
        description: formData.description !== undefined ? formData.description : undefined,
      },
    });
  };

  const handleDeleteCourse = async (id: string) => {
    await deleteCourseMutation.mutateAsync(id);
  };

  const handleBulkImport = async (file: File) => {
    const res = await bulkUploadMutation.mutateAsync({ file });
    return res.data;
  };

  const handleSearch = (query: string) => {
    if (response?.pagination.total === 0 && !search && query.trim()) {
      return;
    }
    setSearch(query);
    setPage(1);
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isAdmin) {
    return (
      <AdminCoursesView
        data={response?.data || []}
        pagination={
          response?.pagination || {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 1,
          }
        }
        isLoading={isCoursesLoading}
        onPageChange={setPage}
        onSearch={handleSearch}
        onCreateCourse={handleCreateCourse}
        onUpdateCourse={handleUpdateCourse}
        onDeleteCourse={handleDeleteCourse}
        onBulkImport={handleBulkImport}
      />
    );
  }

  return <NonAdminCoursesView />;
}
