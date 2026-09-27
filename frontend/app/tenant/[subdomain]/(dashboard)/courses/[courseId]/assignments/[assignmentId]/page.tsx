import { AssignmentView } from "@/components/courses/assignments/assignment-view";

interface AssignmentPageProps {
  params: Promise<{
    courseId: string;
    assignmentId: string;
  }>;
}

export default async function AssignmentDetailPage({
  params,
}: AssignmentPageProps) {
  const resolvedParams = await params;
  return (
    <AssignmentView
      courseId={resolvedParams.courseId}
      assignmentId={resolvedParams.assignmentId}
    />
  );
}
