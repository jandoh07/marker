import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  LecturerListResponse,
  LecturerSingleResponse,
  CreateLecturerInput,
  UpdateLecturerInput,
  BulkUploadOptions,
  BulkUploadResult,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

export const useLecturers = (
  page: number = 1,
  limit: number = 10,
  search: string = "",
) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["lecturers", page, limit, search],
    enabled: user?.role === "ADMIN",
    queryFn: async () => {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
      const res = await api.get<LecturerListResponse>(
        `/lecturers?page=${page}&limit=${limit}${searchParam}`,
      );
      return res.data;
    },
  });
};

export const useCreateLecturer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateLecturerInput) => {
      const res = await api.post<LecturerSingleResponse>("/lecturers", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lecturers"] });
    },
  });
};

export const useUpdateLecturer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateLecturerInput;
    }) => {
      const res = await api.patch<LecturerSingleResponse>(
        `/lecturers/${id}`,
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lecturers"] });
    },
  });
};

export const useDeleteLecturer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete<{ message: string }>(`/lecturers/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lecturers"] });
    },
  });
};

export const useResetLecturerPassword = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, password }: { id: string; password: string }) => {
      const res = await api.patch<LecturerSingleResponse>(`/lecturers/${id}`, {
        password,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lecturers"] });
    },
  });
};

export const useBulkUploadLecturers = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      file,
      options,
    }: {
      file: File;
      options?: Partial<BulkUploadOptions>;
    }) => {
      const formData = new FormData();
      formData.append("file", file);
      if (options) {
        if (options.generateSchoolId !== undefined) {
          formData.append("generateSchoolId", String(options.generateSchoolId));
        }
        if (options.schoolIdPattern) {
          formData.append("schoolIdPattern", options.schoolIdPattern);
        }
        if (options.startNumber !== undefined) {
          formData.append("startNumber", String(options.startNumber));
        }
        if (options.zeroPad !== undefined) {
          formData.append("zeroPad", String(options.zeroPad));
        }
        if (options.passwordPattern) {
          formData.append("passwordPattern", options.passwordPattern);
        }
        if (options.overrideDuplicates !== undefined) {
          formData.append(
            "overrideDuplicates",
            String(options.overrideDuplicates),
          );
        }
      }
      const res = await api.post<{ message: string; data: BulkUploadResult }>(
        "/lecturers/bulk",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lecturers"] });
    },
  });
};
