import { User, Mail, Calendar, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCourseOffering } from "@/hooks/use-course-offerings";
import { useAuth } from "@/context/auth-context";

interface OverviewTabProps {
  courseId: string;
}

export function OverviewTab({ courseId }: OverviewTabProps) {
  const { user } = useAuth();
  const isLecturer = user?.role === "LECTURER";
  const { data: offering, isLoading } = useCourseOffering(courseId);

  if (isLoading || !offering) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-border/80 bg-card p-6 shadow-xs relative overflow-hidden">
          <div className="space-y-4 max-w-4xl">
            <Skeleton className="h-6 w-24 bg-muted/70" />
            <Skeleton className="h-10 w-3/4 bg-muted/70" />
            <Skeleton className="h-20 w-full bg-muted/70" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border/50">
              <Skeleton className="h-14 w-full bg-muted/70" />
              <Skeleton className="h-14 w-full bg-muted/70" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { course, lecturer, term } = offering;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border/80 bg-card p-6 shadow-xs relative overflow-hidden">
        <div className="space-y-4 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
              {course.code}
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
              {course.name}
            </h1>
          </div>

          <p className="text-sm md:text-base text-card-foreground/70 leading-relaxed">
            {course.description || "No description provided."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border/50">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-card-foreground/70">
                  Instructor
                </p>
                <p className="text-sm font-semibold text-card-foreground">
                  {lecturer
                    ? `Dr. ${lecturer.firstName} ${lecturer.lastName}`
                    : "Unassigned"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-500/10 text-blue-500">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-card-foreground/70">
                  Contact Email
                </p>
                <p className="text-sm font-semibold text-card-foreground">
                  {lecturer?.email || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-full bg-amber-500/10 text-amber-500">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-card-foreground/70">
                  Academic Term
                </p>
                <p className="text-sm font-semibold text-card-foreground">
                  {term?.name || "N/A"}
                </p>
              </div>
            </div>

            {isLecturer && (
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-500">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-card-foreground/70">
                    Enrollments
                  </p>
                  <p className="text-sm font-semibold text-card-foreground">
                    {offering.enrollmentsCount || 0} students
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
