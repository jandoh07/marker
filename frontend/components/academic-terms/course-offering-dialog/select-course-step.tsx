import { Button } from "@/components/ui/button";
import { useCourses } from "@/hooks/use-courses";
import { useDebounce } from "@/hooks/use-debounce";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";

interface SelectCourseStepProps {
  selectedCourseId: string;
  onSelect: (courseId: string) => void;
  error?: string;
}

export function SelectCourseStep({
  selectedCourseId,
  onSelect,
  error,
}: SelectCourseStepProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data: coursesResponse } = useCourses(page, 10, debouncedSearch);
  const courses = coursesResponse?.data ?? [];
  const totalPages = coursesResponse?.pagination?.totalPages ?? 1;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-popover-foreground" />
        <input
          type="text"
          placeholder="Search courses by code or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border focus:outline-none"
        />
      </div>

      <div className="space-y-1.5 min-h-45">
        {courses.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-6 text-center">
            <BookOpen className="h-6 w-6 mx-auto text-muted-foreground/50 mb-1" />
            <p className="text-xs text-muted-foreground">
              {search
                ? "No courses match your search."
                : "No courses available in catalog."}
            </p>
          </div>
        ) : (
          courses.map((course) => {
            const isSelected = selectedCourseId === course.id;
            return (
              <div
                key={course.id}
                onClick={() => onSelect(course.id)}
                className={`p-3 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10 shadow-xs"
                    : "border-border/70 hover:border-border hover:bg-muted/30 bg-card"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono px-2 py-0.5 rounded bg-muted text-foreground text-[11px] font-bold shrink-0">
                    {course.code}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{course.name}</p>
                    {course.description && (
                      <p className="text-[11px] text-popover-foreground/70 truncate">
                        {course.description}
                      </p>
                    )}
                  </div>
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 text-primary shrink-0 ml-2" />
                )}
              </div>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-popover-foreground/70 pt-1 border-t border-border/50 mb-2">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-7 w-7 p-0 cursor-pointer text-foreground"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 w-7 p-0 cursor-pointer text-foreground"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
