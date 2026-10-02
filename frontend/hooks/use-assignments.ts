import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  AssignmentListResponse,
  AssignmentSingleResponse,
  AssignmentSubmissionListResponse,
  AssignmentSubmissionSingleResponse,
  CreateAssignmentInput,
  UpdateAssignmentInput,
  SubmitAssignmentInput,
  GradeSubmissionInput,
  GlobalAssignmentListResponse,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

export const useAssignments = (offeringId: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["assignments", offeringId],
    enabled: !!offeringId && !!user,
    queryFn: async () => {
      const res = await api.get<AssignmentListResponse>(
        `/course-offerings/${offeringId}/assignments`,
      );
      return res.data.data;
    },
  });
};

export const useAssignment = (offeringId: string, assignmentId: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["assignments", offeringId, assignmentId],
    enabled: !!offeringId && !!assignmentId && !!user,
    queryFn: async () => {
      const res = await api.get<AssignmentSingleResponse>(
        `/course-offerings/${offeringId}/assignments/${assignmentId}`,
      );
      return res.data.data;
    },
  });
};

export const useCreateAssignment = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateAssignmentInput) => {
      const res = await api.post<AssignmentSingleResponse>(
        `/course-offerings/${offeringId}/assignments`,
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments", offeringId] });
    },
  });
};

export const useUpdateAssignment = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      assignmentId,
      data,
    }: {
      assignmentId: string;
      data: UpdateAssignmentInput;
    }) => {
      const res = await api.patch<AssignmentSingleResponse>(
        `/course-offerings/${offeringId}/assignments/${assignmentId}`,
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments", offeringId] });
    },
  });
};

export const useDeleteAssignment = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (assignmentId: string) => {
      const res = await api.delete<{ message: string }>(
        `/course-offerings/${offeringId}/assignments/${assignmentId}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments", offeringId] });
    },
  });
};

export const useAssignmentSubmissions = (
  offeringId: string,
  assignmentId: string,
) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["assignment-submissions", offeringId, assignmentId],
    enabled:
      !!offeringId && !!assignmentId && !!user && user.role === "LECTURER",
    queryFn: async () => {
      const res = await api.get<AssignmentSubmissionListResponse>(
        `/course-offerings/${offeringId}/assignments/${assignmentId}/submissions`,
      );
      return res.data.data;
    },
  });
};

export const useSubmitAssignment = (
  offeringId: string,
  assignmentId: string,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: SubmitAssignmentInput) => {
      const res = await api.post<AssignmentSubmissionSingleResponse>(
        `/course-offerings/${offeringId}/assignments/${assignmentId}/submissions`,
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignments", offeringId, assignmentId],
      });
    },
  });
};

export const useGradeSubmission = (
  offeringId: string,
  assignmentId: string,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      submissionId,
      data,
    }: {
      submissionId: string;
      data: GradeSubmissionInput;
    }) => {
      const res = await api.patch<AssignmentSubmissionSingleResponse>(
        `/course-offerings/${offeringId}/assignments/${assignmentId}/submissions/${submissionId}/grade`,
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assignment-submissions", offeringId, assignmentId],
      });
    },
  });
};

export const useGlobalAssignments = (params?: {
  page?: number;
  limit?: number;
  courseOfferingId?: string;
  status?: "upcoming" | "past";
}) => {
  const { user } = useAuth();
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 10;
  const courseOfferingId = params?.courseOfferingId;
  const status = params?.status;

  return useQuery({
    queryKey: ["global-assignments", page, limit, courseOfferingId, status],
    enabled: !!user,
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      queryParams.set("page", page.toString());
      queryParams.set("limit", limit.toString());
      if (courseOfferingId && courseOfferingId !== "ALL") {
        queryParams.set("courseOfferingId", courseOfferingId);
      }
      if (status) {
        queryParams.set("status", status);
      }
      const res = await api.get<GlobalAssignmentListResponse>(
        `/assignments?${queryParams.toString()}`,
      );
      return res.data;
    },
  });
};
