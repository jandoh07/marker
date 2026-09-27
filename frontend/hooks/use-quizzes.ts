import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  QuizListResponse,
  QuizSingleResponse,
  CreateQuizRequest,
  UpdateQuizRequest,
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

export const useQuiz = (offeringId: string, quizId: string) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["quizzes", offeringId, quizId],
    enabled: !!offeringId && !!quizId && !!user,
    queryFn: async () => {
      const res = await api.get<QuizSingleResponse>(
        `/course-offerings/${offeringId}/quizzes/${quizId}`,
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
