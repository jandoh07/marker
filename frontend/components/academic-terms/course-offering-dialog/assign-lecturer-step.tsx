import { Button } from "@/components/ui/button";
import { useLecturers } from "@/hooks/use-lecturers";
import { useDebounce } from "@/hooks/use-debounce";
import { useState, useEffect } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Search,
} from "lucide-react";

interface AssignLecturerStepProps {
  selectedLecturerId: string;
  onSelect: (lecturerId: string) => void;
  error?: string;
}

export function AssignLecturerStep({
  selectedLecturerId,
  onSelect,
  error,
}: AssignLecturerStepProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data: lecturersResponse } = useLecturers(page, 10, debouncedSearch);
  const lecturers = lecturersResponse?.data ?? [];
  const totalPages = lecturersResponse?.pagination?.totalPages ?? 1;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-popover-foreground" />
        <input
          type="text"
          placeholder="Search lecturers by name, email, or school ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border focus:outline-none"
        />
      </div>

      <div className="space-y-1.5 min-h-45">
        {lecturers.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-6 text-center">
            <GraduationCap className="h-6 w-6 mx-auto text-muted-foreground/50 mb-1" />
            <p className="text-xs text-popover-foreground/70">
              {search
                ? "No lecturers match your search."
                : "No lecturers registered in the system."}
            </p>
          </div>
        ) : (
          lecturers.map((lecturer) => {
            const isSelected = selectedLecturerId === lecturer.id;
            return (
              <div
                key={lecturer.id}
                onClick={() => onSelect(lecturer.id)}
                className={`p-3 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10 shadow-xs"
                    : "border-border/70 hover:border-border hover:bg-muted/30 bg-card"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-7 w-7 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                    {lecturer.firstName[0]}
                    {lecturer.lastName[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {lecturer.firstName} {lecturer.lastName}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-popover-foreground/70">
                      <span>{lecturer.email || "No email"}</span>
                      {lecturer.schoolId && (
                        <>
                          <span>•</span>
                          <span className="font-mono">{lecturer.schoolId}</span>
                        </>
                      )}
                    </div>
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
        <div className="flex items-center justify-between text-xs text-popover pt-1 border-t border-border/50 mb-2">
          <span className="text-popover-foreground/70">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-7 w-7 p-0 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 w-7 p-0 cursor-pointer"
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
