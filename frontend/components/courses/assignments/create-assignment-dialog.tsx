"use client";

import { useState } from "react";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadCloud, FileText, X, Loader2 } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { api } from "@/lib/axios";
import type { Assignment, AssignmentAttachment } from "@marker/shared";
import {
  useCreateAssignment,
  useUpdateAssignment,
} from "@/hooks/use-assignments";

interface CreateAssignmentDialogProps {
  courseId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assignmentToEdit?: Assignment;
}

export function CreateAssignmentDialog({
  courseId,
  open,
  onOpenChange,
  assignmentToEdit,
}: CreateAssignmentDialogProps) {
  const [title, setTitle] = useState(assignmentToEdit?.title || "");
  const [description, setDescription] = useState(
    assignmentToEdit?.description || "",
  );
  const [dueDate, setDueDate] = useState(
    assignmentToEdit?.dueDate
      ? new Date(assignmentToEdit.dueDate).toISOString().slice(0, 16)
      : "",
  );
  const [maxScore, setMaxScore] = useState(
    assignmentToEdit?.maxScore.toString() || "100",
  );
  const [files, setFiles] = useState<File[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<
    AssignmentAttachment[]
  >(assignmentToEdit?.attachments || []);
  const [isUploading, setIsUploading] = useState(false);

  const { mutateAsync: createAssignment, isPending: isCreating } =
    useCreateAssignment(courseId);
  const { mutateAsync: updateAssignment, isPending: isUpdating } =
    useUpdateAssignment(courseId);

  const isPending = isCreating || isUpdating;

  const onDrop = (acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingAttachment = (index: number) => {
    setExistingAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title || !dueDate || !maxScore) return;

    try {
      setIsUploading(true);
      let attachments: AssignmentAttachment[] = [];

      if (files.length > 0) {
        await Promise.all(
          files.map(async (file) => {
            const fileExt = file.name.split(".").pop() || "bin";

            const presignedRes = await api.post(
              `/course-offerings/${courseId}/assignments/presigned-url`,
              {
                fileType: file.type || "application/octet-stream",
                fileExt,
              },
            );

            const uploadInfo = presignedRes.data.data;
            const formData = new FormData();

            Object.entries(uploadInfo.fields).forEach(([key, value]) => {
              formData.append(key, value as string);
            });
            formData.append("file", file);

            let uploadUrl = uploadInfo.url;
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
              method: "POST",
              body: formData,
            });

            attachments.push({
              name: file.name,
              url: `${uploadInfo.url}/${uploadInfo.key}`,
              size: file.size,
              type: file.type || "application/octet-stream",
            });
          }),
        );
      }

      const allAttachments = [...existingAttachments, ...attachments];

      if (assignmentToEdit) {
        await updateAssignment({
          assignmentId: assignmentToEdit.id,
          data: {
            title,
            description: description || null,
            dueDate: new Date(dueDate).toISOString(),
            maxScore: Number(maxScore),
            attachments: allAttachments.length > 0 ? allAttachments : null,
          },
        });
      } else {
        await createAssignment({
          title,
          description: description || null,
          dueDate: new Date(dueDate).toISOString(),
          maxScore: Number(maxScore),
          attachments: allAttachments.length > 0 ? allAttachments : null,
        });
      }

      if (!assignmentToEdit) {
        setTitle("");
        setDescription("");
        setDueDate("");
        setMaxScore("100");
        setFiles([]);
        setExistingAttachments([]);
      }
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to create assignment", error);
    } finally {
      setIsUploading(false);
    }
  };

  const isLoading = isPending || isUploading;
  const cleanDescription = description.replace(/<[^>]*>?/gm, "").trim();
  const hasDescription = cleanDescription.length > 0;
  const isFormValid =
    title &&
    dueDate &&
    maxScore &&
    (hasDescription || files.length > 0 || existingAttachments.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {assignmentToEdit ? "Edit Assignment" : "Create New Assignment"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-6 py-4 custom-scrollbar">
          <div className="space-y-2">
            <Label>
              Assignment Title <span className="text-destructive">*</span>
            </Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Midterm Project"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>
                Due Date <span className="text-destructive">*</span>
              </Label>
              <Input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>
                Max Score <span className="text-destructive">*</span>
              </Label>
              <Input
                type="number"
                min="1"
                value={maxScore}
                onChange={(e) => setMaxScore(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <RichTextEditor
              value={description}
              onChange={setDescription}
              placeholder="Write the assignment instructions here..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Attachments</Label>
              <div {...getRootProps()}>
                <input {...getInputProps()} />
                <Button type="button" size="sm" className="gap-2 border-dashed">
                  <UploadCloud className="h-4 w-4" />
                  Select Files to Attach
                </Button>
              </div>
            </div>

            {(files.length > 0 || existingAttachments.length > 0) && (
              <div className="mt-3 space-y-1.5">
                {existingAttachments.map((file, i) => (
                  <div
                    key={`existing-${i}`}
                    className="flex items-center justify-between p-2 rounded-md border border-border/70 bg-card/10"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                      <span className="text-xs font-medium truncate max-w-50 sm:max-w-xs">
                        {file.name}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-card-foreground/70 hover:text-destructive hover:bg-destructive/10"
                      onClick={() => removeExistingAttachment(i)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
                {files.map((file, i) => (
                  <div
                    key={`new-${i}`}
                    className="flex items-center justify-between p-2 rounded-md border border-border/70 bg-card/10"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                      <span className="text-xs font-medium truncate max-w-50 sm:max-w-xs">
                        {file.name}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-card-foreground/70 hover:text-destructive hover:bg-destructive/10"
                      onClick={() => removeFile(i)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className="text-card"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!isFormValid || isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {assignmentToEdit ? "Updating..." : "Creating..."}
              </>
            ) : assignmentToEdit ? (
              "Save Changes"
            ) : (
              "Create Assignment"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
