import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  AcademicTerm,
  AcademicTermListResponse,
  AcademicTermSingleResponse,
  CreateAcademicTermInput,
  UpdateAcademicTermInput,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

export const useAcademicTerms = (page: number = 1, limit: number = 50) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["academic-terms", page, limit],
    enabled: !!user,
    queryFn: async () => {
      const res = await api.get<AcademicTermListResponse>(
        `/academic-terms?page=${page}&limit=${limit}`,
      );
      return res.data;
    },
  });
};

export const useCurrentAcademicTerm = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["academic-terms", "current"],
    enabled: !!user,
    queryFn: async () => {
      const res = await api.get<{ data: AcademicTerm }>(
        "/academic-terms/current",
      );
      return res.data.data;
    },
  });
};

export const useAcademicTerm = (id: string) => {
  return useQuery({
    queryKey: ["academic-terms", id],
    enabled: !!id,
    queryFn: async () => {
      const res = await api.get<AcademicTermSingleResponse>(
        `/academic-terms/${id}`,
      );
      return res.data.data;
    },
  });
};

export const useCreateAcademicTerm = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateAcademicTermInput) => {
      const res = await api.post<AcademicTermSingleResponse>(
        "/academic-terms",
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["academic-terms"] });
    },
  });
};

export const useUpdateAcademicTerm = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateAcademicTermInput;
    }) => {
      const res = await api.patch<AcademicTermSingleResponse>(
        `/academic-terms/${id}`,
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["academic-terms"] });
    },
  });
};

export const useDeleteAcademicTerm = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete<{ message: string }>(
        `/academic-terms/${id}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["academic-terms"] });
    },
  });
};
