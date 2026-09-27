import QuizView from "@/components/courses/quizzes/quiz-view";

interface QuizzesPageProps {
  params: Promise<{
    courseId: string;
    quizId: string;
  }>;
}

export default async function QuizzesPage({ params }: QuizzesPageProps) {
  const resolvedParams = await params;
  return (
    <QuizView
      courseId={resolvedParams.courseId}
      quizId={resolvedParams.quizId}
    />
  );
}
