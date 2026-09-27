interface QuizViewProps {
  courseId: string;
  quizId: string;
}

const QuizView = ({ courseId, quizId }: QuizViewProps) => {
  return (
    <div>
      QuizView {courseId} {quizId}
    </div>
  );
};

export default QuizView;
