"use client";

import { useState } from "react";
import { UserManagementView } from "@/components/users/user-management-view";
import {
  useLecturers,
  useCreateLecturer,
  useUpdateLecturer,
  useDeleteLecturer,
  useResetLecturerPassword,
  useBulkUploadLecturers,
} from "@/hooks/use-lecturers";
import { useDebounce } from "@/hooks/use-debounce";
import type { UserFormData } from "@/components/users/user-form-dialog";

export default function LecturersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const limit = 10;

  const { data: response, isLoading } = useLecturers(
    page,
    limit,
    debouncedSearch,
  );

  const createLecturerMutation = useCreateLecturer();
  const updateLecturerMutation = useUpdateLecturer();
  const deleteLecturerMutation = useDeleteLecturer();
  const resetPasswordMutation = useResetLecturerPassword();
  const bulkUploadMutation = useBulkUploadLecturers();

  const handleCreateUser = async (formData: UserFormData) => {
    await createLecturerMutation.mutateAsync({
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
    await updateLecturerMutation.mutateAsync({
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
    await deleteLecturerMutation.mutateAsync(id);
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
      roleTitle="Lecturers"
      roleSingle="Lecturer"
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
