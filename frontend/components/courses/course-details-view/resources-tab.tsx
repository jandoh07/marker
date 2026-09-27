"use client";

import { File, Loader2, Trash2 } from "lucide-react";
import type { CourseResource } from "@marker/shared";
import {
  useCourseResources,
  useDeleteResource,
} from "@/hooks/use-course-resources";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { useState } from "react";

function formatBytes(bytes: number, decimals = 1) {
  if (!+bytes) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

interface ResourcesTabProps {
  courseId: string;
}

function FileRow({
  resource,
  onDelete,
}: {
  resource: CourseResource;
  onDelete: (r: CourseResource) => void;
}) {
  const { user } = useAuth();

  let fileUrl = resource.fileUrl;
  if (
    (fileUrl.includes("localhost") || fileUrl.includes("minio")) &&
    typeof window !== "undefined"
  ) {
    fileUrl = fileUrl.replace(
      /https?:\/\/(localhost|minio):\d+/,
      `http://${window.location.hostname}:9000`,
    );
  }

  const handleDeleteFile = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete(resource);
  };

  return (
    <a
      href={fileUrl}
      download
      target="_blank"
      rel="noopener noreferrer"
      className={`w-full flex items-center gap-3 px-4 ${user?.role === "LECTURER" ? "py-1.5" : "py-3"} hover:bg-card-foreground/4 transition-colors group cursor-pointer`}
    >
      <File className="h-5 w-5 text-card-foreground/40 shrink-0 group-hover:text-primary transition-colors" />
      <span className="text-sm font-medium text-card-foreground truncate group-hover:text-primary transition-colors">
        {resource.title}
      </span>
      <span className="text-[11px] text-card-foreground/80 shrink-0 ml-auto">
        {formatBytes(resource.fileSize)}
      </span>
      {user?.role === "LECTURER" && (
        <Button
          variant={"destructive"}
          size="icon"
          className="h-8 w-8 ml-2"
          onClick={handleDeleteFile}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </a>
  );
}

export function ResourcesTab({ courseId }: ResourcesTabProps) {
  const [resourceToDelete, setResourceToDelete] =
    useState<CourseResource | null>(null);
  const { data: resources = [], isLoading } = useCourseResources(courseId);
  const { mutateAsync: deleteResource } = useDeleteResource(courseId);

  const handleConfirmDelete = async () => {
    if (resourceToDelete) {
      await deleteResource(resourceToDelete.id);
      setResourceToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-card shadow-xs overflow-hidden">
        {resources.length === 0 ? (
          <div className="text-center py-8 text-sm text-card-foreground/50">
            No resources uploaded yet.
          </div>
        ) : (
          <div className="flex flex-col gap-0.5 divide-y divide-border/30">
            {resources.map((res) => (
              <FileRow
                key={res.id}
                resource={res}
                onDelete={(r) => setResourceToDelete(r)}
              />
            ))}
          </div>
        )}
      </div>

      <DeleteDialog
        open={!!resourceToDelete}
        onOpenChange={(open) => !open && setResourceToDelete(null)}
        title="Delete Resource"
        description={
          <>
            Are you sure you want to delete{" "}
            <span className="font-semibold">{resourceToDelete?.title}</span>?
            This action cannot be undone.
          </>
        }
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
