import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { api } from "@/lib/axios";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import type { SessionItem } from "@marker/shared";

export interface SessionsData {
  active: SessionItem[];
  recent: SessionItem[];
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export function useUserSessions() {
  return useQuery<SessionsData>({
    queryKey: ["user-sessions"],
    queryFn: async () => {
      const res = await api.get<{ data: SessionsData }>("/auth/sessions");
      return res.data.data;
    },
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      const res = await api.delete<{ message: string }>(
        `/auth/sessions/${sessionId}`,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-sessions"] });
      toast.add({
        title: "Session revoked",
        description: "The selected session has been successfully terminated.",
        type: "success",
      });
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to revoke session",
        description:
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "An error occurred while revoking the session.",
        type: "error",
      });
    },
  });
}

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await api.post<{ message: string }>(
        "/auth/sessions/revoke-others",
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-sessions"] });
      toast.add({
        title: "Sessions revoked",
        description: "All other active sessions have been terminated.",
        type: "success",
      });
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to revoke sessions",
        description:
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "An error occurred while revoking other sessions.",
        type: "error",
      });
    },
  });
}

export function useChangePassword() {
  const router = useRouter();
  const { logout } = useAuth();

  return useMutation({
    mutationFn: async (data: ChangePasswordInput) => {
      const res = await api.patch<{ message: string }>(
        "/auth/change-password",
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      toast.add({
        title: "Password changed successfully",
        description:
          "All sessions have been revoked for your security. Please log in again.",
        type: "success",
      });
      // Backend automatically clears refresh tokens and revokes all user sessions.
      // Redirect user to login with cleared client-side session.
      logout();
    },
    onError: (error: any) => {
      toast.add({
        title: "Failed to change password",
        description:
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "An error occurred while changing your password.",
        type: "error",
      });
    },
  });
}
