import React from "react";
import { UserManagementView, UserItem } from "@/components/users/user-management-view";

const MOCK_STUDENTS: UserItem[] = [
  {
    id: "stu-1",
    firstName: "Alexander",
    lastName: "Wright",
    email: "alexander.wright@student.edu",
    schoolId: "STU-26-0001",
    createdAt: "2026-08-01T10:00:00.000Z",
    updatedAt: "2026-08-01T10:00:00.000Z",
  },
  {
    id: "stu-2",
    firstName: "Emily",
    lastName: "Taylor",
    email: "emily.taylor@student.edu",
    schoolId: "STU-26-0002",
    createdAt: "2026-08-01T10:05:00.000Z",
    updatedAt: "2026-08-01T10:05:00.000Z",
  },
  {
    id: "stu-3",
    firstName: "David",
    lastName: "Kowalski",
    email: "david.kowalski@student.edu",
    schoolId: "STU-26-0003",
    createdAt: "2026-08-02T11:20:00.000Z",
    updatedAt: "2026-08-02T11:20:00.000Z",
  },
  {
    id: "stu-4",
    firstName: "Sophia",
    lastName: "Garcia",
    email: "sophia.garcia@student.edu",
    schoolId: "STU-26-0004",
    createdAt: "2026-08-03T14:10:00.000Z",
    updatedAt: "2026-08-03T14:10:00.000Z",
  },
  {
    id: "stu-5",
    firstName: "Liam",
    lastName: "Nakamura",
    email: "liam.nakamura@student.edu",
    schoolId: "STU-26-0005",
    createdAt: "2026-08-04T09:30:00.000Z",
    updatedAt: "2026-08-04T09:30:00.000Z",
  },
  {
    id: "stu-6",
    firstName: "Olivia",
    lastName: "Brown",
    email: "olivia.brown@student.edu",
    schoolId: "STU-26-0006",
    createdAt: "2026-08-05T16:45:00.000Z",
    updatedAt: "2026-08-05T16:45:00.000Z",
  },
];

export default function StudentsPage() {
  return (
    <UserManagementView
      roleTitle="Students"
      roleSingle="Student"
      initialUsers={MOCK_STUDENTS}
    />
  );
}
