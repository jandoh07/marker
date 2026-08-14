import React from "react";
import { UserManagementView, UserItem } from "@/components/users/user-management-view";

const MOCK_LECTURERS: UserItem[] = [
  {
    id: "lec-1",
    firstName: "Dr. Sarah",
    lastName: "Jenkins",
    email: "sarah.jenkins@university.edu",
    schoolId: "LEC-26-0001",
    createdAt: "2026-01-15T08:30:00.000Z",
    updatedAt: "2026-01-15T08:30:00.000Z",
  },
  {
    id: "lec-2",
    firstName: "Prof. Robert",
    lastName: "Chen",
    email: "robert.chen@university.edu",
    schoolId: "LEC-26-0002",
    createdAt: "2026-02-01T09:15:00.000Z",
    updatedAt: "2026-02-01T09:15:00.000Z",
  },
  {
    id: "lec-3",
    firstName: "Dr. Michael",
    lastName: "O'Connor",
    email: "michael.oconnor@university.edu",
    schoolId: "LEC-26-0003",
    createdAt: "2026-03-10T11:45:00.000Z",
    updatedAt: "2026-03-10T11:45:00.000Z",
  },
  {
    id: "lec-4",
    firstName: "Dr. Elena",
    lastName: "Rostova",
    email: "elena.rostova@university.edu",
    schoolId: "LEC-26-0004",
    createdAt: "2026-04-05T14:20:00.000Z",
    updatedAt: "2026-04-05T14:20:00.000Z",
  },
  {
    id: "lec-5",
    firstName: "Prof. Kwame",
    lastName: "Mensah",
    email: "kwame.mensah@university.edu",
    schoolId: "LEC-26-0005",
    createdAt: "2026-05-18T10:00:00.000Z",
    updatedAt: "2026-05-18T10:00:00.000Z",
  },
];

export default function LecturersPage() {
  return (
    <UserManagementView
      roleTitle="Lecturers"
      roleSingle="Lecturer"
      initialUsers={MOCK_LECTURERS}
    />
  );
}
