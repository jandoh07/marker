import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type {
  InstitutionSettings,
  UpdateInstitutionSettingsInput,
} from "@marker/shared";
import { toast } from "@/components/ui/toast";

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
        description: error.response?.data?.message || "An error occurred",
        type: "error",
      });
    },
  });
};
