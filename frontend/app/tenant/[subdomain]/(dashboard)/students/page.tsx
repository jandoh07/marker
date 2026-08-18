"use client";

import { useState } from "react";
import { UserManagementView } from "@/components/users/user-management-view";
import {
  useStudents,
  useCreateStudent,
  useUpdateStudent,
  useDeleteStudent,
  useResetStudentPassword,
  useBulkUploadStudents,
} from "@/hooks/use-students";
import { useDebounce } from "@/hooks/use-debounce";
import type { UserFormData } from "@/components/users/user-form-dialog";

export default function StudentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const limit = 10;

  const { data: response, isLoading } = useStudents(
    page,
    limit,
    debouncedSearch,
  );

  const createStudentMutation = useCreateStudent();
  const updateStudentMutation = useUpdateStudent();
  const deleteStudentMutation = useDeleteStudent();
  const resetPasswordMutation = useResetStudentPassword();
  const bulkUploadMutation = useBulkUploadStudents();

  const handleCreateUser = async (formData: UserFormData) => {
    await createStudentMutation.mutateAsync({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      schoolId: formData.schoolId || undefined,
      password: formData.password || undefined,
    });
  };

  const handleUpdateUser = async (
    id: string,
    formData: Partial<UserFormData>,
  ) => {
    await updateStudentMutation.mutateAsync({
      id,
      data: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        schoolId: formData.schoolId || null,
      },
    });
  };

  const handleDeleteUser = async (id: string) => {
    await deleteStudentMutation.mutateAsync(id);
  };

  const handleResetPassword = async (id: string, newPassword: string) => {
    await resetPasswordMutation.mutateAsync({
      id,
      password: newPassword,
    });
  };

  const handleBulkImport = async (file: File) => {
    return await bulkUploadMutation.mutateAsync({ file });
  };

  const handleSearch = (query: string) => {
    if (response?.pagination.total === 0 && !search && query.trim()) {
      return;
    }
    setSearch(query);
    setPage(1);
  };

  return (
    <UserManagementView
      roleTitle="Students"
      roleSingle="Student"
      data={response?.data || []}
      pagination={
        response?.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 1,
        }
      }
      isLoading={isLoading}
      onPageChange={setPage}
      onSearch={handleSearch}
      onCreateUser={handleCreateUser}
      onUpdateUser={handleUpdateUser}
      onDeleteUser={handleDeleteUser}
      onResetPassword={handleResetPassword}
      onBulkImport={handleBulkImport}
    />
  );
}
