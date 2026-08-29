"use client";

import { File, Loader2 } from "lucide-react";
import type { CourseResource } from "@marker/shared";
import { useCourseResources } from "@/hooks/use-course-resources";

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
  isLecturer?: boolean;
}

function FileRow({ resource }: { resource: CourseResource }) {
  let fileUrl = resource.fileUrl;
  if ((fileUrl.includes("localhost") || fileUrl.includes("minio")) && typeof window !== "undefined") {
    fileUrl = fileUrl.replace(/https?:\/\/(localhost|minio):\d+/, `http://${window.location.hostname}:9000`);
  }

  return (
    <a
      href={fileUrl}
      download
      target="_blank"
      rel="noopener noreferrer"
      className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-card-foreground/4 transition-colors group cursor-pointer"
    >
      <File className="h-4 w-4 text-card-foreground/40 shrink-0 group-hover:text-primary transition-colors" />
      <span className="text-sm font-medium text-card-foreground truncate group-hover:text-primary transition-colors">
        {resource.title}
      </span>
      <span className="text-[11px] text-card-foreground/40 shrink-0 ml-auto">
        {formatBytes(resource.fileSize)}
      </span>
    </a>
  );
}

export function ResourcesTab({ courseId }: ResourcesTabProps) {
  const { data: resources = [], isLoading } = useCourseResources(courseId);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-card p-2 shadow-xs">
        {resources.length === 0 ? (
          <div className="text-center py-8 text-sm text-card-foreground/50">
            No resources uploaded yet.
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {resources.map((res) => (
              <FileRow key={res.id} resource={res} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
