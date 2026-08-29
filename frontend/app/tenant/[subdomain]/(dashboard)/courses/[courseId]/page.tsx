import { CourseDetailsView } from "@/components/courses/course-details-view/course-details-view";

interface CoursePageProps {
  params: Promise<{
    subdomain: string;
    courseId: string;
  }>;
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const resolvedParams = await params;
  return <CourseDetailsView courseId={resolvedParams.courseId} />;
}
