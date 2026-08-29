import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import axios, { AxiosProgressEvent } from "axios";
import type {
  ResourceListResponse,
  ResourceSingleResponse,
  UpdateResourceInput,
  GeneratePresignedUrlResponse,
} from "@marker/shared";
import { useAuth } from "@/context/auth-context";

const resourceKeys = {
  all: (offeringId: string) => ["course-resources", offeringId] as const,
};

export const useCourseResources = (offeringId: string | null | undefined) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: resourceKeys.all(offeringId ?? ""),
    enabled: !!user && !!offeringId,
    queryFn: async () => {
      const res = await api.get<ResourceListResponse>(
        `/course-offerings/${offeringId}/resources`,
      );
      return res.data.data;
    },
  });
};

export const useUploadResource = (offeringId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      title,
      description,
      onUploadProgress,
    }: {
      file: File;
      title: string;
      description?: string;
      onUploadProgress?: (progressEvent: AxiosProgressEvent) => void;
    }) => {
      const fileExt = file.name.split(".").pop() || "bin";
      const presignedRes = await api.post<GeneratePresignedUrlResponse>(
        `/course-offerings/${offeringId}/resources/presigned-url`,
        {
          fileType: file.type || "application/octet-stream",
          fileExt,
        },
      );

      const { url, fields, key } = presignedRes.data.data;

      const formData = new FormData();
      Object.entries(fields).forEach(([k, v]) => {
        formData.append(k, v);
      });
      formData.append("file", file);

      let uploadUrl = url;
      if ((uploadUrl.includes("localhost") || uploadUrl.includes("minio")) && typeof window !== "undefined") {
        uploadUrl = uploadUrl.replace(/https?:\/\/(localhost|minio):\d+/, `http://${window.location.hostname}:9000`);
      }

      await axios.post(uploadUrl, formData, {
        onUploadProgress,
      });

      const res = await api.post<ResourceSingleResponse>(
        `/course-offerings/${offeringId}/resources`,
        {
          title,
          description,
          fileUrl: `${url}/${key}`,
          fileType: file.type || "application/octet-stream",
          fileSize: file.size,
        },
      );

      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: resourceKeys.all(offeringId),
      });
    },
  });
};

export const useUpdateResource = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateResourceInput;
    }) => {
      const res = await api.patch<ResourceSingleResponse>(
        `/course-offerings/${offeringId}/resources/${id}`,
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: resourceKeys.all(offeringId),
      });
    },
  });
};

export const useDeleteResource = (offeringId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete<{ message: string }>(
        `/course-offerings/${offeringId}/resources/${id}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: resourceKeys.all(offeringId),
      });
    },
  });
};
