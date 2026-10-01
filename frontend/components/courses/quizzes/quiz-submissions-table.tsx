"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import type { QuizResponse } from "@marker/shared";
import { Search, AlertCircle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useQuizAttempts } from "@/hooks/use-quizzes";
import {
  QuizGradingSheet,
  type QuizSubmissionItem,
} from "./quiz-grading-sheet";

function formatDateSafe(
  val: string | Date | null | undefined,
  fmt: string = "MMM d, h:mm a",
  fallback = "--",
): string {
  if (!val) return fallback;
  const d = new Date(val);
  if (isNaN(d.getTime())) return fallback;
  return format(d, fmt);
}

interface QuizSubmissionsTableProps {
  quiz: QuizResponse;
  courseId: string;
  quizId: string;
}

export function QuizSubmissionsTable({
  quiz,
  courseId,
  quizId,
}: QuizSubmissionsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubmission, setSelectedSubmission] =
    useState<QuizSubmissionItem | null>(null);
  const [isGradingOpen, setIsGradingOpen] = useState(false);

  const { data: rawAttempts, isLoading } = useQuizAttempts(courseId, quizId);

  const totalPoints =
    quiz.totalPoints ??
    quiz.questions?.reduce((acc, q) => acc + (q.points || 0), 0) ??
    0;

  const submissions: QuizSubmissionItem[] = useMemo(() => {
    if (!rawAttempts || !Array.isArray(rawAttempts)) return [];

    return rawAttempts.map((att: any) => ({
      id: att.id,
      student: {
        id: att.student?.id || "",
        firstName: att.student?.firstName || "",
        lastName: att.student?.lastName || "",
        email: att.student?.email || "",
        schoolId: att.student?.schoolId || "",
      },
      status: att.status as "GRADED" | "SUBMITTED" | "IN_PROGRESS",
      startedAt: att.startedAt,
      submittedAt: att.submittedAt,
      score: att.score,
      maxScore: att.maxScore,
      responses: (att.responses || []).map((r: any) => {
        const q = r.question || {};
        const correctOpt = q.options?.find((o: any) => o.isCorrect);
        const isCorrect =
          r.pointsAwarded !== null && r.pointsAwarded !== undefined
            ? r.pointsAwarded > 0
            : (r.selectedOption?.isCorrect ?? false);
        return {
          questionId: r.questionId,
          questionText: q.questionText || "Question",
          type: q.type || "MULTIPLE_CHOICE",
          points: q.points || 0,
          pointsAwarded: r.pointsAwarded,
          selectedOptionId: r.selectedOptionId,
          selectedOptionText: r.selectedOption?.optionText || null,
          correctOptionText: correctOpt?.optionText,
          isCorrect,
          writtenAnswer: r.writtenAnswer,
          expectedAnswer: q.expectedAnswer,
          feedback: r.feedback,
          options: q.options || [],
        };
      }),
    }));
  }, [rawAttempts]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      const term = searchTerm.toLowerCase();
      const fullName =
        `${sub.student.firstName} ${sub.student.lastName}`.toLowerCase();
      return (
        fullName.includes(term) ||
        sub.student.email.toLowerCase().includes(term) ||
        sub.student.schoolId.toLowerCase().includes(term)
      );
    });
  }, [submissions, searchTerm]);

  const gradedCount = submissions.filter((s) => s.status === "GRADED").length;
  const totalCount = submissions.length;

  const handleRowClick = (sub: QuizSubmissionItem) => {
    setSelectedSubmission(sub);
    setIsGradingOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-card">
            Submissions ({gradedCount}/{totalCount})
          </h2>
        </div>
        <div className="relative w-full sm:w-64 md:w-72 shrink-0">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-card-foreground/50" />
          <Input
            placeholder="Search students..."
            className="pl-9 py-2 bg-card text-card-foreground"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
            <p className="text-sm text-card-foreground/60">
              Loading submissions...
            </p>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="h-10 w-10 text-card-foreground/50 mb-3" />
            <h3 className="text-lg font-semibold text-card-foreground/70">
              No Submissions Found
            </h3>
            <p className="text-sm text-card-foreground/50 mt-1 max-w-sm">
              {searchTerm
                ? "No students match your search criteria."
                : "No students have attempted this quiz yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-semibold">Student</TableHead>
                  <TableHead className="font-semibold">Student Email</TableHead>
                  <TableHead className="font-semibold">School ID</TableHead>
                  <TableHead className="font-semibold">Submitted At</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="text-right font-semibold">
                    Score
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions.map((sub) => {
                  const isGraded = sub.score !== null;
                  return (
                    <TableRow
                      key={sub.id}
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => handleRowClick(sub)}
                    >
                      <TableCell>
                        <span className="font-medium text-card-foreground">
                          {sub.student.firstName} {sub.student.lastName}
                        </span>
                      </TableCell>
                      <TableCell className="text-card-foreground/80">
                        {sub.student.email}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="font-semibold rounded-sm"
                        >
                          {sub.student.schoolId}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-card-foreground/80">
                        {formatDateSafe(sub.submittedAt)}
                      </TableCell>
                      <TableCell>
                        {sub.status === "GRADED" && (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/40 text-emerald-500 bg-emerald-500/10 text-xs font-semibold"
                          >
                            Graded
                          </Badge>
                        )}
                        {sub.status === "SUBMITTED" && (
                          <Badge
                            variant="outline"
                            className="border-amber-500/40 text-amber-500 bg-amber-500/10 text-xs font-semibold"
                          >
                            Needs Review
                          </Badge>
                        )}
                        {sub.status === "IN_PROGRESS" && (
                          <Badge
                            variant="outline"
                            className="border-blue-500/40 text-blue-500 bg-blue-500/10 text-xs font-semibold"
                          >
                            In Progress
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {isGraded ? (
                          <span className="font-bold text-card-foreground">
                            {sub.score}{" "}
                            <span className="font-normal text-xs text-card-foreground/60">
                              / {totalPoints}
                            </span>
                          </span>
                        ) : (
                          <span className="italic text-card-foreground/50 text-sm">
                            --
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <QuizGradingSheet
        submission={selectedSubmission}
        maxScore={totalPoints}
        open={isGradingOpen}
        onOpenChange={setIsGradingOpen}
        courseId={courseId}
        quizId={quizId}
      />
    </div>
  );
}
