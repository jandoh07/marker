"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { Plus, Loader2 } from "lucide-react";
import { ResourcesTab } from "./resources-tab";
import { AssignmentsTab } from "./assignments-tab";
import { QuizzesTab } from "./quizzes-tab";
import { OverviewTab } from "./overview-tab";
import { useUploadResource } from "@/hooks/use-course-resources";
import { CreateAssignmentDialog } from "../assignments/create-assignment-dialog";
import { CreateQuizDialog } from "../quizzes/create-quiz-dialog";

type TabType = "overview" | "resources" | "assignments" | "quizzes";

interface CourseDetailViewProps {
  courseId: string;
}

export function CourseDetailsView({ courseId }: CourseDetailViewProps) {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabType) || "overview";
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [isCreateAssignmentOpen, setIsCreateAssignmentOpen] = useState(false);
  const [isCreateQuizOpen, setIsCreateQuizOpen] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get("tab") as TabType;
    if (
      tabParam &&
      ["resources", "assignments", "quizzes"].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const isLecturer = user?.role === "LECTURER";

  const uploadMutation = useUploadResource(courseId);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isUploading = uploadMutation.isPending;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadProgress(0);
      await uploadMutation.mutateAsync({
        file,
        title: file.name,
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
            setUploadProgress(percentCompleted);
          }
        },
      });
    } catch (error: any) {
      console.error("Upload failed", error);
      toast.add({
        title: "Upload Failed",
        description: error.message || "An unexpected error occurred",
        type: "error",
      });
    } finally {
      setUploadProgress(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "resources", label: "Resources" },
    { key: "assignments", label: "Assignments" },
    { key: "quizzes", label: "Quizzes" },
  ];

  const getActionButtonText = () => {
    switch (activeTab) {
      case "resources":
        return isUploading
          ? uploadProgress !== null
            ? `Uploading ${uploadProgress}%`
            : "Uploading..."
          : "Add Resource";
      case "assignments":
        return "Add Assignment";
      case "quizzes":
        return "Create Quiz";
      default:
        return "";
    }
  };

  const handleActionClick = () => {
    if (activeTab === "resources") {
      fileInputRef.current?.click();
    } else if (activeTab === "assignments") {
      setIsCreateAssignmentOpen(true);
    } else if (activeTab === "quizzes") {
      setIsCreateQuizOpen(true);
    }
  };

  const showAction = isLecturer && activeTab !== "overview";

  return (
    <div className="flex flex-col gap-6 p-1.5 md:p-8 max-w-7xl mx-auto w-full">
      <div className="flex items-center justify-between border-b border-border/70">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "border-primary text-primary font-semibold"
                    : "border-muted-foreground/40 text-muted-foreground hover:text-foreground hover:border-border/60"
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        {showAction && (
          <Button
            size="sm"
            className="h-8 gap-1.5 font-medium cursor-pointer hidden md:flex shrink-0 mb-1"
            onClick={handleActionClick}
            disabled={isUploading}
          >
            {isUploading && activeTab === "resources" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>{getActionButtonText()}</span>
          </Button>
        )}
      </div>

      <input
        type="file"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
        disabled={isUploading}
      />

      <div className="w-full">
        {activeTab === "overview" && <OverviewTab courseId={courseId} />}
        {activeTab === "resources" && <ResourcesTab courseId={courseId} />}
        {activeTab === "assignments" && (
          <AssignmentsTab courseId={courseId} isLecturer={isLecturer} />
        )}
        {activeTab === "quizzes" && (
          <QuizzesTab
            courseId={courseId}
            isLecturer={isLecturer}
            onCreateQuiz={() => setIsCreateQuizOpen(true)}
          />
        )}
      </div>

      {showAction && (
        <Button
          size="icon"
          className="fixed bottom-22 right-6 h-14 w-14 rounded-full shadow-lg cursor-pointer md:hidden z-50"
          onClick={handleActionClick}
          disabled={isUploading}
        >
          {isUploading && activeTab === "resources" ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Plus className="h-6 w-6" />
          )}
        </Button>
      )}

      <CreateAssignmentDialog
        courseId={courseId}
        open={isCreateAssignmentOpen}
        onOpenChange={setIsCreateAssignmentOpen}
      />

      <CreateQuizDialog
        courseId={courseId}
        open={isCreateQuizOpen}
        onOpenChange={setIsCreateQuizOpen}
      />
    </div>
  );
}
