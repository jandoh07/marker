"use client";

import { useState } from "react";
import type { Assignment, AssignmentSubmission } from "@marker/shared";
import { useAssignmentSubmissions } from "@/hooks/use-assignments";
import { Loader2, Search, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { GradingSheet } from "./grading-sheet";
import { Badge } from "@/components/ui/badge";

interface LecturerSubmissionsTableProps {
  courseId: string;
  assignmentId: string;
  assignment: Assignment;
}

export function LecturerSubmissionsTable({
  courseId,
  assignmentId,
  assignment,
}: LecturerSubmissionsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubmission, setSelectedSubmission] =
    useState<AssignmentSubmission | null>(null);
  const [isGradingOpen, setIsGradingOpen] = useState(false);

  const { data: submissions = [], isLoading } = useAssignmentSubmissions(
    courseId,
    assignmentId,
  );

  const filteredSubmissions = submissions.filter((sub) => {
    const term = searchTerm.toLowerCase();
    const matchesName = `${sub.student?.firstName} ${sub.student?.lastName}`
      .toLowerCase()
      .includes(term);
    const matchesEmail = sub.student?.email?.toLowerCase().includes(term);
    return matchesName || matchesEmail;
  });

  const gradedCount = submissions.filter((s) => s.grade !== null).length;
  const totalCount = submissions.length;

  const handleRowClick = (sub: AssignmentSubmission) => {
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
        <div className="relative w-full sm:w-64 md:w-74 shrink-0">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-card-foreground" />
          <Input
            placeholder="Search students..."
            className="pl-9 py-2 bg-card text-card-foreground text-sm md:text-base"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center items-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
                : "No students have submitted this assignment yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="text-xs md:text-sm">
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-semibold">Student</TableHead>
                  <TableHead className="font-semibold">Student Email</TableHead>
                  <TableHead className="font-semibold">School ID</TableHead>
                  <TableHead className="font-semibold">Submitted At</TableHead>
                  <TableHead className="text-right font-semibold">
                    Grade
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions.map((sub) => {
                  const isGraded = sub.grade !== null;
                  return (
                    <TableRow
                      key={sub.id}
                      className="cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => handleRowClick(sub)}
                    >
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {sub.student?.firstName} {sub.student?.lastName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{sub.student?.email}</TableCell>
                      <TableCell className="text-muted-foreground">
                        <Badge
                          variant="secondary"
                          className="font-semibold rounded-sm"
                        >
                          {sub.student?.schoolId}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(sub.submittedAt), "MMM d, h:mm a")}
                      </TableCell>
                      <TableCell className="text-right">
                        {isGraded ? (
                          <span className="font-semibod">
                            {sub.grade}{" "}
                            <span className="font-normal text-xs">
                              / {assignment.maxScore}
                            </span>
                          </span>
                        ) : (
                          <span className="italic text-sm">--</span>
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

      <GradingSheet
        courseId={courseId}
        assignmentId={assignmentId}
        submission={selectedSubmission}
        maxScore={assignment.maxScore}
        open={isGradingOpen}
        onOpenChange={setIsGradingOpen}
      />
    </div>
  );
}
