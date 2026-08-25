import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  CourseOfferingListResponse,
  CourseOfferingSingleResponse,
  CreateCourseOfferingInput,
  UpdateCourseOfferingInput,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

export const useCourseOfferings = (
  termId?: string | null,
  page: number = 1,
  limit: number = 50,
  search: string = "",
) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["course-offerings", termId, page, limit, search],
    enabled: !!user && !!termId,
    queryFn: async () => {
      if (!termId) return { data: [], pagination: { page: 1, limit: 50, total: 0, totalPages: 0 } };
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
      const res = await api.get<CourseOfferingListResponse>(
        `/course-offerings?termId=${termId}&page=${page}&limit=${limit}${searchParam}`,
      );
      return res.data;
    },
  });
};

export const useCourseOffering = (id: string) => {
  return useQuery({
    queryKey: ["course-offerings", id],
    enabled: !!id,
    queryFn: async () => {
      const res = await api.get<CourseOfferingSingleResponse>(
        `/course-offerings/${id}`,
      );
      return res.data.data;
    },
  });
};

export const useCreateCourseOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateCourseOfferingInput) => {
      const res = await api.post<CourseOfferingSingleResponse>(
        "/course-offerings",
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-offerings"] });
    },
  });
};

export const useUpdateCourseOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateCourseOfferingInput;
    }) => {
      const res = await api.patch<CourseOfferingSingleResponse>(
        `/course-offerings/${id}`,
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-offerings"] });
    },
  });
};

export const useDeleteCourseOffering = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete<{ message: string }>(
        `/course-offerings/${id}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-offerings"] });
    },
  });
};
