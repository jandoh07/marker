"use client";

import { useState } from "react";
import type { Assignment, AssignmentAttachment } from "@marker/shared";
import { useSubmitAssignment } from "@/hooks/use-assignments";
import {
  RichTextEditor,
  RichTextDisplay,
} from "@/components/ui/rich-text-editor";
import { Button } from "@/components/ui/button";
import { UploadCloud, FileText, X, Loader2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { format } from "date-fns";
import { api } from "@/lib/axios";

interface StudentSubmissionPanelProps {
  courseId: string;
  assignmentId: string;
  assignment: Assignment;
}

export function StudentSubmissionPanel({
  courseId,
  assignmentId,
  assignment,
}: StudentSubmissionPanelProps) {
  const submission = assignment.submissions?.[0];

  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<
    AssignmentAttachment[]
  >([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const { mutateAsync: submitAssignment, isPending: isSubmitting } =
    useSubmitAssignment(courseId, assignmentId);

  const handleEdit = () => {
    if (submission) {
      setDescription(submission.description || "");
      setExistingAttachments(submission.attachments || []);
      setFiles([]);
      setIsEditing(true);
    }
  };

  const removeExistingAttachment = (index: number) => {
    setExistingAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const onDrop = (acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    try {
      setIsUploading(true);
      let attachments: AssignmentAttachment[] = [];

      if (files.length > 0) {
        await Promise.all(
          files.map(async (file) => {
            const fileExt = file.name.split(".").pop() || "";
            const presignedRes = await api.post(
              `/course-offerings/${courseId}/assignments/${assignmentId}/submissions/presigned-url`,
              {
                fileType: file.type || "application/octet-stream",
                fileExt,
              },
            );

            const { url, key, fileUrl } = presignedRes.data.data;
            let uploadUrl = url;
            if (
              (uploadUrl.includes("localhost") ||
                uploadUrl.includes("minio")) &&
              typeof window !== "undefined"
            ) {
              uploadUrl = uploadUrl.replace(
                /https?:\/\/(localhost|minio):\d+/,
                `http://${window.location.hostname}:9000`,
              );
            }

            await fetch(uploadUrl, {
              method: "PUT",
              body: file,
              headers: {
                "Content-Type": file.type || "application/octet-stream",
              },
            });

            attachments.push({
              name: file.name,
              url: fileUrl || `${url}/${key}`,
              size: file.size,
              type: file.type || "application/octet-stream",
            });
          }),
        );
      }

      const allAttachments = [...existingAttachments, ...attachments];

      await submitAssignment({
        description: description || null,
        attachments: allAttachments.length > 0 ? allAttachments : null,
      });

      setIsEditing(false);
    } catch (error) {
      console.error("Submission failed", error);
    } finally {
      setIsUploading(false);
    }
  };

  const isPastDue = new Date() > new Date(assignment.dueDate);

  if (submission && !isEditing) {
    const isGraded = submission.grade !== null;
    return (
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4 gap-4">
            <h2 className="text-xl font-bold text-card-foreground">
              Your Submission
            </h2>
            <div className="flex items-center gap-3">
              <div className="text-sm font-medium text-card-foreground bg-muted/10 px-3 py-1.5 rounded-md">
                Submitted on{" "}
                {format(new Date(submission.submittedAt), "MMM d, yyyy h:mm a")}
              </div>
              {!isPastDue && !isGraded && (
                <Button variant="outline" size="sm" onClick={handleEdit}>
                  Edit Submission
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {submission.description && (
              <div className="p-4 rounded-md border border-border/10 bg-muted/5">
                <RichTextDisplay content={submission.description} />
              </div>
            )}

            {submission.attachments && submission.attachments.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {submission.attachments.map((file: any, i: number) => {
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
                      className="flex items-center justify-between gap-2 p-3 rounded-lg border border-border/70 hover:border-primary/50 hover:bg-primary/10 transition-colors"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-sm font-medium text-card-foreground truncate">
                          {file.name}
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {isGraded && (
            <div className="mt-4 p-5 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
              <h3 className="font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
                Grade: {submission.grade} / {assignment.maxScore}
              </h3>
              {submission.feedback && (
                <div className="text-sm text-card-foreground">
                  <span className="font-medium">Feedback: </span>
                  {submission.feedback}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const isLoading = isUploading || isSubmitting;

  const hasChanges = isEditing
    ? description !== (submission?.description || "") ||
      files.length > 0 ||
      existingAttachments.length !==
        ((submission?.attachments as any[])?.length || 0)
    : true;

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
      <div className="p-6 sm:p-8 flex flex-col gap-6">
        <div>
          <h2 className="text-xl font-bold text-card-foreground">
            {isEditing ? "Edit Assignment Submission" : "Submit Assignment"}
          </h2>
          <p className="text-sm text-card-foreground/70 mt-1">
            Provide your answer using the text editor or upload your files
            below.
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <RichTextEditor
              value={description}
              onChange={setDescription}
              placeholder="Write your answer here..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                {...getRootProps()}
              >
                <input {...getInputProps()} />
                <UploadCloud className="h-4 w-4 mr-2" />
                Upload Files
              </Button>
              <span className="text-xs text-card-foreground/60">
                Max file size: 10MB
              </span>
            </div>

            {(files.length > 0 || existingAttachments.length > 0) && (
              <div className="mt-4 space-y-2">
                {existingAttachments.map((file, i) => (
                  <div
                    key={`existing-${i}`}
                    className="flex items-center justify-between p-3 rounded-md border border-border/70"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium text-card-foreground truncate max-w-50 sm:max-w-xs">
                        {file.name}
                      </span>
                      <span className="text-xs text-card-foreground/70">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeExistingAttachment(i)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {files.map((file, i) => (
                  <div
                    key={`new-${i}`}
                    className="flex items-center justify-between p-3 rounded-md border border-border/70"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium text-card-foreground truncate max-w-50 sm:max-w-xs">
                        {file.name}
                      </span>
                      <span className="text-xs text-card-foreground/70">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeFile(i)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            {isEditing && (
              <Button
                variant="outline"
                onClick={() => setIsEditing(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
            )}
            <Button
              onClick={handleSubmit}
              disabled={
                isLoading ||
                (description.length === 0 &&
                  files.length === 0 &&
                  existingAttachments.length === 0) ||
                isPastDue ||
                (isEditing && !hasChanges)
              }
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : isPastDue ? (
                "Past Due"
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Submit Assignment"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
