import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  QuizListResponse,
  QuizSingleResponse,
  QuizResponse,
  CreateQuizRequest,
  UpdateQuizRequest,
  QuizAttemptSingleResponse,
  SaveQuizResponseRequest,
  QuizResponseItemSingleResponse,
  GradeQuizResponseRequest,
  GlobalQuizListResponse,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

export const useQuizzes = (offeringId: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["quizzes", offeringId],
    enabled: !!offeringId && !!user,
    queryFn: async () => {
      const res = await api.get<QuizListResponse>(
        `/course-offerings/${offeringId}/quizzes`,
      );
      return res.data.data;
    },
  });
};

export const useQuiz = (
  offeringId: string,
  quizId: string,
  options?: { includeQuestions?: boolean },
) => {
  const { user } = useAuth();
  const includeQuestions = options?.includeQuestions ?? true;

  return useQuery({
    queryKey: ["quizzes", offeringId, quizId],
    enabled: !!offeringId && !!quizId && !!user,
    queryFn: async () => {
      const res = await api.get<QuizSingleResponse>(
        `/course-offerings/${offeringId}/quizzes/${quizId}`,
        {
          params: includeQuestions ? { includeQuestions: true } : undefined,
        },
      );
      return res.data.data;
    },
  });
};

export const useCreateQuiz = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateQuizRequest) => {
      const res = await api.post<QuizSingleResponse>(
        `/course-offerings/${offeringId}/quizzes`,
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes", offeringId] });
    },
  });
};

export const useUpdateQuiz = (offeringId: string, quizId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: UpdateQuizRequest) => {
      const res = await api.patch<QuizSingleResponse>(
        `/course-offerings/${offeringId}/quizzes/${quizId}`,
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes", offeringId] });
      queryClient.invalidateQueries({
        queryKey: ["quizzes", offeringId, quizId],
      });
    },
  });
};

export const useDeleteQuiz = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quizId: string) => {
      const res = await api.delete<{ message: string }>(
        `/course-offerings/${offeringId}/quizzes/${quizId}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes", offeringId] });
    },
  });
};

export const useStartQuizAttempt = (offeringId: string, quizId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post<QuizAttemptSingleResponse>(
        `/course-offerings/${offeringId}/quizzes/${quizId}/attempts`,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["quizzes", offeringId, quizId],
      });
    },
  });
};

export const useSaveQuizResponse = (
  offeringId: string,
  quizId: string,
  attemptId?: string,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      questionId,
      data,
    }: {
      questionId: string;
      data: SaveQuizResponseRequest;
    }) => {
      if (!attemptId) throw new Error("No active attempt");
      const res = await api.put<QuizResponseItemSingleResponse>(
        `/course-offerings/${offeringId}/quizzes/${quizId}/attempts/${attemptId}/responses/${questionId}`,
        data,
      );
      return res.data.data;
    },
    onSuccess: (savedItem) => {
      queryClient.setQueryData<QuizResponse>(
        ["quizzes", offeringId, quizId],
        (old) => {
          if (!old || !old.attempt) return old;
          const currentResponses = old.attempt.responses || [];
          const existingIdx = currentResponses.findIndex(
            (r) => r.questionId === savedItem.questionId,
          );
          let updatedResponses;
          if (existingIdx !== -1) {
            updatedResponses = [...currentResponses];
            updatedResponses[existingIdx] = {
              ...updatedResponses[existingIdx],
              ...savedItem,
            };
          } else {
            updatedResponses = [...currentResponses, savedItem];
          }
          return {
            ...old,
            attempt: {
              ...old.attempt,
              responses: updatedResponses,
            },
          };
        },
      );
    },
  });
};

export const useSubmitQuizAttempt = (
  offeringId: string,
  quizId: string,
  attemptId?: string,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!attemptId) throw new Error("No active attempt");
      const res = await api.post<QuizAttemptSingleResponse>(
        `/course-offerings/${offeringId}/quizzes/${quizId}/attempts/${attemptId}/submit`,
        {},
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["quizzes", offeringId, quizId],
      });
      queryClient.invalidateQueries({
        queryKey: ["quizzes", offeringId],
      });
    },
  });
};

export const useQuizAttempts = (offeringId: string, quizId: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["quizzes", offeringId, quizId, "attempts"],
    enabled: !!offeringId && !!quizId && !!user && user.role === "LECTURER",
    queryFn: async () => {
      const res = await api.get<{ data: any[] }>(
        `/course-offerings/${offeringId}/quizzes/${quizId}/attempts`,
      );
      return res.data.data;
    },
  });
};

export const useGradeQuizResponse = (offeringId: string, quizId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      attemptId,
      questionId,
      data,
    }: {
      attemptId: string;
      questionId: string;
      data: GradeQuizResponseRequest;
    }) => {
      const res = await api.patch<{ message: string; data: any }>(
        `/course-offerings/${offeringId}/quizzes/${quizId}/attempts/${attemptId}/questions/${questionId}/grade`,
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["quizzes", offeringId, quizId, "attempts"],
      });
      queryClient.invalidateQueries({
        queryKey: ["quizzes", offeringId, quizId],
      });
    },
  });
};

export const useGlobalQuizzes = (params?: {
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
    queryKey: ["global-quizzes", page, limit, courseOfferingId, status],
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
      const res = await api.get<GlobalQuizListResponse>(
        `/quizzes?${queryParams.toString()}`,
      );
      return res.data;
    },
  });
};
