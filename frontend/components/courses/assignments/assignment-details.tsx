"use client";

import type { Assignment } from "@marker/shared";
import { format } from "date-fns";
import {
  Clock,
  FileText,
  Download,
  MoreHorizontal,
  Pencil,
  Trash2,
  EllipsisVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDeleteAssignment } from "@/hooks/use-assignments";
import { DeleteDialog } from "@/components/ui/delete-dialog";
import { CreateAssignmentDialog } from "./create-assignment-dialog";

interface AssignmentDetailsProps {
  assignment: Assignment;
  isLecturer: boolean;
  courseId: string;
}

export function AssignmentDetails({
  assignment,
  isLecturer,
  courseId,
}: AssignmentDetailsProps) {
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const { mutateAsync: deleteAssignment, isPending: isDeleting } =
    useDeleteAssignment(courseId);

  const isPastDue = new Date() > new Date(assignment.dueDate);

  const handleDelete = async () => {
    try {
      await deleteAssignment(assignment.id);
      setIsDeleteDialogOpen(false);
      router.push(`/courses/${courseId}?tab=assignments`);
    } catch (error) {
      console.error("Failed to delete assignment", error);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
      <div className="p-4 flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-card-foreground">
              {assignment.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-card-foreground/70 font-medium">
              <span
                className={`flex items-center gap-1.5 ${isPastDue ? "text-destructive" : ""}`}
              >
                <Clock className="h-4 w-4" />
                Due {format(new Date(assignment.dueDate), "MMM d, yyyy h:mm a")}
                {isPastDue && (
                  <span className="ml-2 px-2 py-0.5 rounded bg-destructive/10 text-destructive text-[10px] font-bold uppercase tracking-wider">
                    Overdue
                  </span>
                )}
              </span>
              <span className="flex items-center gap-1.5">
                <div className="h-4 w-px bg-border mx-1" />
                {assignment.maxScore} Points Possible
              </span>
            </div>
          </div>

          {isLecturer && (
            <DropdownMenu>
              <DropdownMenuTrigger className="shrink-0 rounded-md -mr-1.5 p-0.5 hover:bg-card-foreground/20">
                <EllipsisVertical className="h-5 w-5 text-card-foreground/70 hover:text-card-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => setIsEditDialogOpen(true)}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="h-px w-full bg-border/40" />

        <div className="text-card-foreground">
          {assignment.description ? (
            <div
              className="prose prose-sm sm:prose-base max-w-none text-card-foreground prose-headings:text-foreground prose-p:text-card-foreground prose-strong:text-foreground"
              dangerouslySetInnerHTML={{ __html: assignment.description }}
            />
          ) : (
            <p className="text-muted-foreground italic text-sm">
              No description provided.
            </p>
          )}
        </div>

        {assignment.attachments && assignment.attachments.length > 0 && (
          <div className="space-y-3 pt-4">
            <h3 className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Attached Materials
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {assignment.attachments.map((file: any, i: number) => {
                let fileUrl = file.url;
                if (
                  (fileUrl.includes("localhost") ||
                    fileUrl.includes("minio")) &&
                  typeof window !== "undefined"
                ) {
                  fileUrl = fileUrl.replace(
                    /https?:\/\/(localhost|minio):\d+/,
                    `http://${window.location.hostname}:9000`,
                  );
                }

                return (
                  <a
                    key={i}
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 p-3 rounded-lg border border-border/70 bg-card/20 hover:bg-primary/10 hover:border-primary/30 transition-colors group"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="p-2 bg-primary/10 rounded-md text-primary shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col truncate">
                        <span className="text-sm font-medium text-card-foreground truncate">
                          {file.name}
                        </span>
                        <span className="text-xs text-card-foreground/70">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-card-foreground/70 group-hover:text-primary shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {isLecturer && (
        <>
          <CreateAssignmentDialog
            courseId={courseId}
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            assignmentToEdit={assignment}
          />
          <DeleteDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            title="Delete Assignment"
            description="Are you sure you want to delete this assignment? This action cannot be undone and will delete all student submissions."
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  );
}
