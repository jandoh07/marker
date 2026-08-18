"use client";

import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { BookOpen, Search, Users, FileText, ArrowRight, Clock, GraduationCap } from "lucide-react";

export interface StudentLecturerCourse {
  id: string;
  name: string;
  code: string;
  description?: string;
  term: string;
  lecturerName?: string;
  enrolledStudentsCount?: number;
  resourcesCount?: number;
  assignmentsCount?: number;
  colorClass: string;
}

const HARDCODED_ENROLLED_COURSES: StudentLecturerCourse[] = [
  {
    id: "1",
    name: "Introduction to Databases",
    code: "CS201",
    description: "Learn relational database design, SQL querying, transaction management, and indexing.",
    term: "First Semester 2025/2026",
    lecturerName: "Dr. Kwame Mensah",
    enrolledStudentsCount: 64,
    resourcesCount: 12,
    assignmentsCount: 3,
    colorClass: "from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-500",
  },
  {
    id: "2",
    name: "Data Structures & Algorithms",
    code: "CS210",
    description: "Comprehensive study of abstract data structures, trees, graphs, sorting, and algorithmic complexity.",
    term: "First Semester 2025/2026",
    lecturerName: "Prof. Sarah Jenkins",
    enrolledStudentsCount: 82,
    resourcesCount: 18,
    assignmentsCount: 4,
    colorClass: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-500",
  },
  {
    id: "3",
    name: "Computer Networks & Security",
    code: "CS305",
    description: "Deep dive into OSI layers, TCP/UDP sockets, routing algorithms, and network packet analysis.",
    term: "First Semester 2025/2026",
    lecturerName: "Dr. Alan Turing",
    enrolledStudentsCount: 45,
    resourcesCount: 8,
    assignmentsCount: 2,
    colorClass: "from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-500",
  },
  {
    id: "4",
    name: "Software Engineering & Architecture",
    code: "SWE401",
    description: "Design patterns, agile development, CI/CD pipelines, clean architecture, and team collaboration.",
    term: "First Semester 2025/2026",
    lecturerName: "Dr. Kwame Mensah",
    enrolledStudentsCount: 50,
    resourcesCount: 15,
    assignmentsCount: 5,
    colorClass: "from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-500",
  },
];

export function NonAdminCoursesView() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const isLecturer = user?.role === "LECTURER";

  const filteredCourses = HARDCODED_ENROLLED_COURSES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-sidebar">
            {isLecturer ? "Teaching Courses" : "My Enrolled Courses"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isLecturer
              ? "Access your assigned course offerings, upload lecture resources, and manage student assessments."
              : "Access your active coursework, lecture materials, assignments, and quizzes."}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10"
          />
        </div>
      </div>

      {/* Courses Cards Grid */}
      {filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-border bg-card/50">
          <BookOpen className="h-10 w-10 text-muted-foreground/60 mb-3" />
          <h3 className="text-base font-semibold">No courses found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {searchQuery
              ? "No courses matched your search criteria."
              : "You are not currently enrolled or assigned to any courses."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card
              key={course.id}
              className="flex flex-col justify-between border-border/70 hover:border-primary/40 hover:shadow-lg transition-all duration-200 group bg-card overflow-hidden"
            >
              <div>
                <div
                  className={`p-4 border-b bg-gradient-to-r ${course.colorClass} flex items-center justify-between`}
                >
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-background/80 backdrop-blur-xs shadow-xs">
                    {course.code}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-foreground/80">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Active Term</span>
                  </div>
                </div>

                <CardHeader className="pt-4 pb-2">
                  <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
                    {course.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-2 text-xs leading-relaxed mt-1">
                    {course.description || "No description provided."}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 pt-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                    <span>{course.lecturerName || "Assigned Lecturer"}</span>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-3">
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{course.resourcesCount} Resources</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{course.enrolledStudentsCount} Students</span>
                    </div>
                  </div>
                </CardContent>
              </div>

              <CardFooter className="pt-2 pb-4">
                <Button
                  className="w-full justify-between group/btn cursor-pointer"
                  variant="outline"
                >
                  <span>Enter Course</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
