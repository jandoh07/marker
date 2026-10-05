import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, refreshAccessToken } from "@/lib/axios";
import { clearAuthSession } from "@/lib/auth-session";
import type {
  DeleteInstitutionInput,
  Institution,
  InstitutionSettings,
  UpdateInstitutionNameInput,
  UpdateInstitutionSettingsInput,
  UpdateSubdomainInput,
} from "@marker/shared";
import { toast } from "@/components/ui/toast";

export const useInstitution = () => {
  return useQuery({
    queryKey: ["institution"],
    queryFn: async () => {
      const res = await api.get<{ data: Institution }>("/institutions");
      return res.data.data;
    },
  });
};

export const useUpdateInstitutionName = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateInstitutionNameInput) => {
      const res = await api.patch<{ data: Institution }>(
        "/institutions/name",
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institution"] });
      refreshAccessToken().catch(() => {});
      toast.add({
        title: "Institution name updated",
        description: "The institution name has been updated successfully.",
        type: "success",
      });
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to update institution name",
        description:
          error.response?.data?.message || error.message || "An error occurred",
        type: "error",
      });
    },
  });
};

export const useUploadInstitutionLogo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<{ data: { logoUrl: string } }>(
        "/institutions/logo",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institution"] });
      refreshAccessToken().catch(() => {});
      toast.add({
        title: "Logo updated",
        description: "Institution logo uploaded successfully.",
        type: "success",
      });
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to upload logo",
        description:
          error.response?.data?.message || error.message || "An error occurred",
        type: "error",
      });
    },
  });
};

export const useDeleteInstitutionLogo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await api.delete<{ message: string }>("/institutions/logo");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institution"] });
      refreshAccessToken().catch(() => {});
      toast.add({
        title: "Logo removed",
        description: "Institution logo has been deleted.",
        type: "success",
      });
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to delete logo",
        description:
          error.response?.data?.message || error.message || "An error occurred",
        type: "error",
      });
    },
  });
};

export const useChangeSubdomain = () => {
  return useMutation({
    mutationFn: async (data: UpdateSubdomainInput) => {
      const res = await api.patch<{
        message: string;
        data: { oldSubdomain: string; newSubdomain: string };
      }>("/institutions/subdomain", data);
      return res.data;
    },
    onSuccess: (res) => {
      toast.add({
        title: "Subdomain updated",
        description:
          "All active sessions have been revoked. Redirecting to your new subdomain login...",
        type: "success",
      });
      if (typeof window !== "undefined") {
        const rootDomain =
          process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
          window.location.host.split(".").slice(1).join(".") ||
          "localhost:3000";
        const protocol = window.location.protocol;
        const newHost = `${res.data.newSubdomain}.${rootDomain}`;
        setTimeout(() => {
          window.location.href = `${protocol}//${newHost}/login`;
        }, 2000);
      }
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to change subdomain",
        description:
          error.response?.data?.message || error.message || "An error occurred",
        type: "error",
      });
    },
  });
};

export const useExportInstitutionData = () => {
  const [isExporting, setIsExporting] = useState(false);

  const exportData = async (format: "json" | "csv" = "json") => {
    try {
      setIsExporting(true);
      const res = await api.get("/institutions/export", {
        params: { format },
        responseType: "blob",
      });

      const disposition = res.headers["content-disposition"];
      let filename = `institution-export-${format}-${new Date().toISOString().split("T")[0]}.zip`;
      if (disposition) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match?.[1]) {
          filename = match[1];
        }
      }

      const blob = new Blob([res.data], { type: "application/zip" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.add({
        title: "Export downloaded",
        description: `Export completed successfully (${format.toUpperCase()}).`,
        type: "success",
      });
    } catch (error: any) {
      toast.add({
        title: "Export failed",
        description:
          error.response?.data?.message ||
          error.message ||
          "Failed to download export",
        type: "error",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return { exportData, isExporting };
};

export const useInstitutionSettings = () => {
  return useQuery({
    queryKey: ["institution-settings"],
    queryFn: async () => {
      const res = await api.get<{ data: InstitutionSettings }>(
        "/institutions/settings",
      );
      return res.data.data;
    },
  });
};

export const useUpdateInstitutionSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateInstitutionSettingsInput) => {
      const res = await api.patch<{ data: InstitutionSettings }>(
        "/institutions/settings",
        data,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institution-settings"] });
      toast.add({
        title: "Settings updated successfully",
        type: "success",
      });
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to update settings",
        description:
          error.response?.data?.message || error.message || "An error occurred",
        type: "error",
      });
    },
  });
};

export const useDeleteInstitution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: DeleteInstitutionInput) => {
      const res = await api.delete<{ message: string }>("/institutions", {
        data,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.clear();
      clearAuthSession();
      toast.add({
        title: "Institution deleted",
        description:
          "The institution and all associated data have been permanently removed.",
        type: "success",
      });

      if (typeof window !== "undefined") {
        const rootDomain =
          process.env.NEXT_PUBLIC_ROOT_DOMAIN ||
          window.location.host.split(".").slice(1).join(".") ||
          "localhost:3000";
        const protocol = window.location.protocol;
        setTimeout(() => {
          window.location.href = `${protocol}//${rootDomain}`;
        }, 1500);
      }
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to delete institution",
        description:
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "An error occurred",
        type: "error",
      });
    },
  });
};

