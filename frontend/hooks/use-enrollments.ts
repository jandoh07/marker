import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  EnrollmentListResponse,
  EligibleStudentListResponse,
  EnrollSingleStudentInput,
  EnrollBulkStudentsInput,
  EnrollBulkResponse,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

const enrollmentKeys = {
  all: (offeringId: string) => ["enrollments", offeringId] as const,
  list: (offeringId: string, page: number, limit: number, search: string) =>
    ["enrollments", offeringId, "list", page, limit, search] as const,
  eligible: (offeringId: string, page: number, limit: number, search: string) =>
    ["enrollments", offeringId, "eligible", page, limit, search] as const,
};

export const useEnrollments = (
  offeringId: string | null | undefined,
  page: number = 1,
  limit: number = 50,
  search: string = "",
) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: enrollmentKeys.list(offeringId ?? "", page, limit, search),
    enabled: !!user && !!offeringId,
    queryFn: async () => {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
      const res = await api.get<EnrollmentListResponse>(
        `/course-offerings/${offeringId}/enrollments?page=${page}&limit=${limit}${searchParam}`,
      );
      return res.data;
    },
  });
};

export const useEligibleStudents = (
  offeringId: string | null | undefined,
  page: number = 1,
  limit: number = 50,
  search: string = "",
) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: enrollmentKeys.eligible(offeringId ?? "", page, limit, search),
    enabled: !!user && !!offeringId,
    queryFn: async () => {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
      const res = await api.get<EligibleStudentListResponse>(
        `/course-offerings/${offeringId}/enrollments/eligible?page=${page}&limit=${limit}${searchParam}`,
      );
      return res.data;
    },
  });
};

export const useEnrollStudent = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: EnrollSingleStudentInput) => {
      const res = await api.post(
        `/course-offerings/${offeringId}/enrollments`,
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: enrollmentKeys.all(offeringId),
      });
      // Also refresh offering list so enrollmentsCount stays in sync
      queryClient.invalidateQueries({ queryKey: ["course-offerings"] });
    },
  });
};

export const useEnrollBulk = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: EnrollBulkStudentsInput) => {
      const res = await api.post<EnrollBulkResponse>(
        `/course-offerings/${offeringId}/enrollments/bulk`,
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: enrollmentKeys.all(offeringId),
      });
      queryClient.invalidateQueries({ queryKey: ["course-offerings"] });
    },
  });
};

export const useUnenrollStudent = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (enrollmentId: string) => {
      const res = await api.delete<{ message: string }>(
        `/course-offerings/${offeringId}/enrollments/${enrollmentId}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: enrollmentKeys.all(offeringId),
      });
      queryClient.invalidateQueries({ queryKey: ["course-offerings"] });
    },
  });
};
