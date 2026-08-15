"use client";

import React, { useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MoreVertical,
  Plus,
  Upload,
  Search,
  Eye,
  Pencil,
  KeyRound,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { UserDetailsDialog } from "./user-details-dialog";
import { UserFormDialog, type UserFormData } from "./user-form-dialog";
import { ResetPasswordDialog } from "./reset-password-dialog";
import { BulkImportDialog } from "./bulk-import-dialog";
import { MobileSpeedDial } from "./mobile-speed-dial";

export type UserItem = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  schoolId?: string | null;
  createdAt: string;
  updatedAt: string;
};

interface UserManagementViewProps {
  roleTitle: "Lecturers" | "Students";
  roleSingle: "Lecturer" | "Student";
  initialUsers: UserItem[];
}

export function UserManagementView({
  roleTitle,
  roleSingle,
  initialUsers,
}: UserManagementViewProps) {
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Dialog states
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
      const query = searchQuery.toLowerCase();
      return (
        fullName.includes(query) ||
        u.email.toLowerCase().includes(query) ||
        (u.schoolId && u.schoolId.toLowerCase().includes(query))
      );
    });
  }, [users, searchQuery]);

  // Paginated users
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, currentPage]);

  // Dialog handlers
  const handleOpenAdd = () => {
    setEditMode(false);
    setSelectedUser(null);
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (user: UserItem) => {
    setSelectedUser(user);
    setEditMode(true);
    setIsAddEditOpen(true);
  };

  const handleOpenDetails = (user: UserItem) => {
    setSelectedUser(user);
    setIsDetailsOpen(true);
  };

  const handleOpenResetPassword = (user: UserItem) => {
    setSelectedUser(user);
    setIsResetPasswordOpen(true);
  };

  const handleDeleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const handleSaveUser = (formData: UserFormData) => {
    if (editMode && selectedUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === selectedUser.id
            ? {
                ...u,
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                schoolId: formData.schoolId || null,
                updatedAt: new Date().toISOString(),
              }
            : u,
        ),
      );
    } else {
      const newUser: UserItem = {
        id: `user-${Date.now()}`,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        schoolId: formData.schoolId || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setUsers((prev) => [newUser, ...prev]);
    }
    setIsAddEditOpen(false);
  };

  const handleSaveNewPassword = (newPassword: string) => {
    setIsResetPasswordOpen(false);
    alert(
      `Password reset successfully for ${selectedUser?.firstName} ${selectedUser?.lastName}`,
    );
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex flex-col gap-2 md:gap-6 p-1 md:p-8 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <div className="hidden md:flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="">
          <h1 className="text-2xl font-bold tracking-tight text-sidebar">
            {roleTitle}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your institution's {roleTitle.toLowerCase()}, view records,
            or import datasets.
          </p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setIsBulkUploadOpen(true)}
            className="bg-sidebar text-sidebar-foreground hover:bg-sidebar/70 hover:text-sidebar-foreground"
          >
            <Upload className="h-4 w-4 mr-2" />
            Bulk Import
          </Button>
          <Button onClick={handleOpenAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Add {roleSingle}
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center justify-between gap-4 bg-sidebar sm:p-2 md:p-4 rounded-xl">
        <div className="relative flex-1 sm:w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sidebar-foreground" />
          <Input
            placeholder={`Search by name, email, or school ID...`}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9 h-10 placeholder:text-sidebar-foreground/80 text-sidebar-foreground border-0 sm:border border-sidebar-foreground focus-visible:border-none focus-visible:ring-0"
          />
        </div>
        <div className="text-xs text-sidebar-foreground hidden sm:block">
          Total:{" "}
          <span className="font-semibold text-sidebar-foreground">
            {filteredUsers.length}
          </span>{" "}
          {roleTitle.toLowerCase()}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-70 md:pl-4">Name</TableHead>
              <TableHead>School ID</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Date Added</TableHead>
              <TableHead className="text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-32 text-center text-sidebar-foreground/70"
                >
                  No {roleTitle.toLowerCase()} found matching your query.
                </TableCell>
              </TableRow>
            ) : (
              paginatedUsers.map((user) => (
                <TableRow key={user.id} className="group">
                  {/* Name column */}
                  <TableCell className="font-medium md:pl-4">
                    <button
                      onClick={() => handleOpenDetails(user)}
                      className="flex items-center gap-3 text-left hover:underline text-sidebar-foreground cursor-pointer transition-colors focus:outline-hidden"
                    >
                      <span className="font-semibold text-sidebar-foreground">
                        {user.firstName} {user.lastName}
                      </span>
                    </button>
                  </TableCell>

                  {/* School ID column */}
                  <TableCell>
                    {user.schoolId ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-medium">
                        {user.schoolId}
                      </span>
                    ) : (
                      <span className="text-xs text-sidebar-foreground/60 italic">
                        N/A
                      </span>
                    )}
                  </TableCell>

                  {/* Email column */}
                  <TableCell className="font-mono text-xs">
                    {user.email}
                  </TableCell>

                  {/* Date Added column */}
                  <TableCell className="text-xs">
                    {formatDate(user.createdAt)}
                  </TableCell>

                  {/* Actions column */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-sidebar-foreground hover:bg-sidebar-foreground/15 hover:text-sidebar-foreground aria-expanded:bg-sidebar-foreground/15 aria-expanded:text-sidebar-foreground data-popup-open:bg-sidebar-foreground/15 cursor-pointer"
                          >
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem
                          onClick={() => handleOpenDetails(user)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(user)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit {roleSingle}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleOpenResetPassword(user)}
                        >
                          <KeyRound className="h-4 w-4 mr-2" />
                          Reset Password
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-sidebar-foreground/40 bg-sidebar text-xs text-sidebar-foreground">
          <div>
            Showing{" "}
            <span className="font-medium">
              {filteredUsers.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {Math.min(currentPage * itemsPerPage, filteredUsers.length)}
            </span>{" "}
            of <span className="font-medium">{filteredUsers.length}</span>{" "}
            results
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0 bg-sidebar"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            >
              <ChevronLeft className="size-4 text-sidebar-foreground" />
            </Button>
            <span className="px-2 font-medium">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0 bg-sidebar"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <UserDetailsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        user={selectedUser}
        roleSingle={roleSingle}
        onEdit={handleOpenEdit}
      />

      <UserFormDialog
        key={`${editMode}-${selectedUser?.id ?? "new"}`}
        open={isAddEditOpen}
        onOpenChange={setIsAddEditOpen}
        user={selectedUser}
        editMode={editMode}
        roleSingle={roleSingle}
        onSave={handleSaveUser}
      />

      <ResetPasswordDialog
        key={selectedUser?.id ?? "no-user"}
        open={isResetPasswordOpen}
        onOpenChange={setIsResetPasswordOpen}
        user={selectedUser}
        onSave={handleSaveNewPassword}
      />

      <BulkImportDialog
        open={isBulkUploadOpen}
        onOpenChange={setIsBulkUploadOpen}
        roleTitle={roleTitle}
        onImport={() => {}}
      />

      <MobileSpeedDial
        roleSingle={roleSingle}
        onAdd={handleOpenAdd}
        onBulkImport={() => setIsBulkUploadOpen(true)}
      />
    </div>
  );
}
