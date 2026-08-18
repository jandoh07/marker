import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  CourseListResponse,
  CourseSingleResponse,
  CreateCourseInput,
  UpdateCourseInput,
  CourseBulkUploadResult,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

export const useCourses = (
  page: number = 1,
  limit: number = 10,
  search: string = "",
  termId?: string,
) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["courses", page, limit, search, termId],
    enabled: !!user,
    queryFn: async () => {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
      const termParam = termId ? `&termId=${encodeURIComponent(termId)}` : "";
      const res = await api.get<CourseListResponse>(
        `/courses?page=${page}&limit=${limit}${searchParam}${termParam}`,
      );
      return res.data;
    },
  });
};

export const useCourse = (id: string) => {
  return useQuery({
    queryKey: ["courses", id],
    enabled: !!id,
    queryFn: async () => {
      const res = await api.get<CourseSingleResponse>(`/courses/${id}`);
      return res.data;
    },
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateCourseInput) => {
      const res = await api.post<CourseSingleResponse>("/courses", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
};

export const useUpdateCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateCourseInput;
    }) => {
      const res = await api.patch<CourseSingleResponse>(`/courses/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
};

export const useDeleteCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete<{ message: string }>(`/courses/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
};

export const useBulkUploadCourses = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      file,
      overrideDuplicates = false,
    }: {
      file: File;
      overrideDuplicates?: boolean;
    }) => {
      const formData = new FormData();
      formData.append("file", file);
      if (overrideDuplicates) {
        formData.append("overrideDuplicates", "true");
      }
      const res = await api.post<{
        message: string;
        data: CourseBulkUploadResult;
      }>("/courses/bulk", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
};
