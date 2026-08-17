import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  NotebookText,
  Settings,
  Users,
} from "lucide-react";

export type Role = "ADMIN" | "LECTURER" | "STUDENT";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  role: Role[];
  mobilePosition?: "bottom" | "hamburger";
};

export type CourseNavItem = {
  id: string;
  name: string;
  code: string;
  colorClass: string;
};

export const PLACEHOLDER_COURSES: CourseNavItem[] = [
  {
    id: "1",
    name: "Introduction to Databases",
    code: "CS201",
    colorClass: "bg-blue-500",
  },
  {
    id: "2",
    name: "Data Structures & Algorithms",
    code: "CS210",
    colorClass: "bg-green-500",
  },
  {
    id: "3",
    name: "Computer Networks",
    code: "CS305",
    colorClass: "bg-amber-500",
  },
];

export const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    role: ["ADMIN"],
  },
  {
    title: "Academic Terms",
    href: "/academic-terms",
    icon: CalendarDays,
    role: ["ADMIN"],
    mobilePosition: "hamburger",
  },
  {
    title: "Courses",
    href: "/courses",
    icon: BookOpen,
    role: ["ADMIN", "LECTURER", "STUDENT"],
  },
  {
    title: "Enrollments",
    href: "/enrollments",
    icon: ClipboardList,
    role: ["ADMIN"],
    mobilePosition: "hamburger",
  },
  {
    title: "Lecturers",
    href: "/lecturers",
    icon: GraduationCap,
    role: ["ADMIN"],
  },
  { title: "Students", href: "/students", icon: Users, role: ["ADMIN"] },
  {
    title: "Assignments",
    href: "/assignments",
    icon: NotebookText,
    role: ["LECTURER", "STUDENT"],
  },
  {
    title: "Quizzes",
    href: "/quizzes",
    icon: NotebookPen,
    role: ["LECTURER", "STUDENT"],
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    role: ["ADMIN"],
    mobilePosition: "hamburger",
  },
];


export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
