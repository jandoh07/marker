import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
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

export const navItems: NavItem[] = [
  {
    title: "Academic Terms",
    href: "/academic-terms",
    icon: CalendarDays,
    role: ["ADMIN"],
  },
  {
    title: "Courses",
    href: "/courses",
    icon: BookOpen,
    role: ["ADMIN", "LECTURER", "STUDENT"],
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
