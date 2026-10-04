"use client";

import { useState, useMemo } from "react";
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
  ShieldAlert,
  Loader2,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UserDetailsDialog } from "./user-details-dialog";
import { UserFormDialog, type UserFormData } from "./user-form-dialog";
import { ResetPasswordDialog } from "./reset-password-dialog";
import { BulkImportDialog } from "./bulk-import-dialog";
import { MobileSpeedDial } from "./mobile-speed-dial";
import { useAuth } from "@/context/auth-context";
import { toast } from "@/components/ui/toast";
import type {
  Pagination,
  UserResponse,
  BulkUploadResult,
} from "@marker/shared";

interface UserManagementViewProps {
  roleTitle: "Lecturers" | "Students";
  roleSingle: "Lecturer" | "Student";
  data: UserResponse[];
  pagination: Pagination;
  isLoading?: boolean;
  onPageChange?: (page: number) => void;
  onSearch?: (query: string) => void;
  onCreateUser?: (data: UserFormData) => Promise<void> | void;
  onUpdateUser?: (
    id: string,
    data: Partial<UserFormData>,
  ) => Promise<void> | void;
  onDeleteUser?: (id: string) => Promise<void> | void;
  onResetPassword?: (id: string, newPassword: string) => Promise<void> | void;
  onBulkImport?: (
    file: File,
  ) =>
    | Promise<BulkUploadResult | { data: BulkUploadResult } | void>
    | BulkUploadResult
    | void;
}

export function UserManagementView({
  roleTitle,
  roleSingle,
  data = [],
  pagination,
  isLoading = false,
  onPageChange,
  onSearch,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onResetPassword,
  onBulkImport,
}: UserManagementViewProps) {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserResponse | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [resetPasswordSession, setResetPasswordSession] = useState(100);

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-112.5 p-6 text-center max-w-md mx-auto">
        <div className="p-4 rounded-full bg-destructive/10 text-destructive mb-4">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold tracking-tight">Access Denied</h2>
        <p className="text-sm text-muted-foreground mt-2">
          You do not have permission to view or manage {roleTitle.toLowerCase()}
          . Only administrators have access to this page.
        </p>
      </div>
    );
  }

  const handleOpenAdd = () => {
    setEditMode(false);
    setSelectedUser(null);
    setFormSession((s) => s + 1);
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (user: UserResponse) => {
    setSelectedUser(user);
    setEditMode(true);
    setFormSession((s) => s + 1);
    setIsAddEditOpen(true);
  };

  const handleOpenDetails = (user: UserResponse) => {
    setSelectedUser(user);
    setIsDetailsOpen(true);
  };

  const handleOpenResetPassword = (user: UserResponse) => {
    setSelectedUser(user);
    setResetPasswordSession((s) => s + 1);
    setIsResetPasswordOpen(true);
  };

  const handleSaveUser = async (formData: UserFormData) => {
    if (editMode && selectedUser) {
      if (onUpdateUser) {
        await onUpdateUser(selectedUser.id, formData);
      }
    } else {
      if (onCreateUser) {
        await onCreateUser(formData);
      }
    }
    setIsAddEditOpen(false);
    toast.add({
      title: "User saved successfully",
      type: "success",
    });
  };

  const handleOpenDelete = (user: UserResponse) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      setIsDeleting(true);
      if (onDeleteUser) {
        await onDeleteUser(userToDelete.id);
      }
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch?.(value);
  };

  const handleSaveNewPassword = async (newPassword: string) => {
    if (selectedUser && onResetPassword) {
      await onResetPassword(selectedUser.id, newPassword);
    }
    setIsResetPasswordOpen(false);
  };

  const handleBulkImport = async (file: File) => {
    if (onBulkImport) {
      return await onBulkImport(file);
    }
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

  const currentPage = pagination?.page ?? 1;
  const totalPages = pagination?.totalPages ?? 1;
  const totalItems = pagination?.total ?? data.length;
  const itemsPerPage = pagination?.limit ?? 10;

  return (
    <div className="flex flex-col gap-2 md:gap-6 p-1 md:p-8 max-w-7xl mx-auto w-full mb-20 md:mb-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-sidebar">
            {roleTitle}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your institution's {roleTitle.toLowerCase()}, view records,
            or import datasets.
          </p>
        </div>
        <div className="hidden md:flex items-center justify-end gap-2">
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
      <div className="flex items-center justify-between gap-4 bg-sidebar sm:p-2 md:p-4 rounded-xl mt-2">
        <div className="relative flex-1 sm:w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sidebar-foreground" />
          <Input
            placeholder={
              !isLoading && totalItems === 0 && !searchQuery
                ? `No ${roleTitle.toLowerCase()} to search...`
                : "Search by name, email, or school ID..."
            }
            value={searchQuery}
            onChange={handleSearchChange}
            disabled={!isLoading && totalItems === 0 && !searchQuery}
            className="pl-9 h-10 placeholder:text-sidebar-foreground/80 text-sidebar-foreground border-0 sm:border border-sidebar-foreground focus-visible:ring-0 focus-visible:border-sidebar-foreground disabled:bg-transparent disabled:cursor-not-allowed text-sm md:text-base"
          />
        </div>
        <div className="text-xs text-sidebar-foreground hidden sm:block">
          Total:{" "}
          <span className="font-semibold text-sidebar-foreground">
            {totalItems}
          </span>{" "}
          {roleTitle.toLowerCase()}
        </div>
      </div>
      <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">
        <Table className="text-xs md:text-sm">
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
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Loading {roleTitle.toLowerCase()}...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-32 text-center text-sidebar-foreground/70"
                >
                  {searchQuery
                    ? `No ${roleTitle.toLowerCase()} found matching your search.`
                    : `No ${roleTitle.toLowerCase()} added yet.`}
                </TableCell>
              </TableRow>
            ) : (
              data.map((user) => (
                <TableRow key={user.id} className="group">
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
                  <TableCell className="font-mono text-xs">
                    {user.email || "N/A"}
                  </TableCell>
                  <TableCell className="text-xs">
                    {formatDate(user.createdAt)}
                  </TableCell>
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
                          onClick={() => handleOpenDelete(user)}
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

        <div className="flex items-center justify-between px-4 py-3 border-t border-sidebar-foreground/40 bg-sidebar text-xs text-sidebar-foreground">
          <div>
            Showing{" "}
            <span className="font-medium">
              {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {Math.min(currentPage * itemsPerPage, totalItems)}
            </span>{" "}
            of <span className="font-medium">{totalItems}</span> results
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0 bg-sidebar text-sidebar-foreground"
              disabled={currentPage <= 1 || isLoading}
              onClick={() => onPageChange?.(Math.max(currentPage - 1, 1))}
            >
              <ChevronLeft className="size-4 text-sidebar-foreground" />
            </Button>
            <span className="px-2 font-medium">
              {currentPage} / {totalPages || 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0 bg-sidebar text-sidebar-foreground"
              disabled={currentPage >= totalPages || isLoading}
              onClick={() =>
                onPageChange?.(Math.min(currentPage + 1, totalPages))
              }
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {roleSingle}</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-popover-foreground">
                {userToDelete
                  ? `${userToDelete.firstName} ${userToDelete.lastName}`
                  : `this ${roleSingle.toLowerCase()}`}
              </span>
              ? This action cannot be undone and will permanently remove their
              account and associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeleting}
              className="text-foreground"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-white"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <UserDetailsDialog
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        user={selectedUser}
        roleSingle={roleSingle}
        onEdit={handleOpenEdit}
      />

      <UserFormDialog
        key={formSession}
        open={isAddEditOpen}
        onOpenChange={setIsAddEditOpen}
        user={selectedUser}
        editMode={editMode}
        roleSingle={roleSingle}
        onSave={handleSaveUser}
      />

      <ResetPasswordDialog
        key={resetPasswordSession}
        open={isResetPasswordOpen}
        onOpenChange={setIsResetPasswordOpen}
        user={selectedUser}
        onSave={handleSaveNewPassword}
      />

      <BulkImportDialog
        open={isBulkUploadOpen}
        onOpenChange={setIsBulkUploadOpen}
        roleTitle={roleTitle}
        onImport={handleBulkImport}
      />

      <MobileSpeedDial
        roleSingle={roleSingle}
        onAdd={handleOpenAdd}
        onBulkImport={() => setIsBulkUploadOpen(true)}
      />
    </div>
  );
}
