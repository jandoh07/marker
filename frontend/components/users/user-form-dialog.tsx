"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
} from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UserItem } from "./user-management-view";

export interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  schoolId: string;
  password: string;
}

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserItem | null;
  editMode: boolean;
  roleSingle: "Lecturer" | "Student";
  onSave: (formData: UserFormData) => void;
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  editMode,
  roleSingle,
  onSave,
}: UserFormDialogProps) {
  const [formData, setFormData] = useState<UserFormData>({
    firstName: "",
    lastName: "",
    email: "",
    schoolId: "",
    password: "",
  });

  // Reset form when dialog opens or user/editMode changes
  useEffect(() => {
    if (open) {
      if (editMode && user) {
        setFormData({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          schoolId: user.schoolId || "",
          password: "",
        });
      } else {
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          schoolId: "",
          password: "",
        });
      }
    }
  }, [open, editMode, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader className="px-2 pt-2">
          <ResponsiveDialogTitle>
            {editMode ? `Edit ${roleSingle}` : `Add New ${roleSingle}`}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            Enter the user information below. Fields marked with * are required.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <form onSubmit={handleSubmit} className="">
          <div className="space-y-4 pt-4 px-2">
            <div className="flex flex-col md:grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium block mb-1">
                  First Name *
                </label>
                <Input
                  required
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  placeholder="e.g. Jane"
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">
                  Last Name *
                </label>
                <Input
                  required
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  placeholder="e.g. Doe"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium block mb-1">
                Email Address *
              </label>
              <Input
                required
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="e.g. jane.doe@university.edu"
              />
            </div>

            <div>
              <label className="text-xs font-medium block mb-1">
                School ID (Optional)
              </label>
              <Input
                value={formData.schoolId}
                onChange={(e) =>
                  setFormData({ ...formData, schoolId: e.target.value })
                }
                placeholder="e.g. 260001 (Leave blank to auto-generate)"
              />
            </div>

            {!editMode && (
              <div>
                <label className="text-xs font-medium block mb-1">
                  Initial Password (Optional)
                </label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Leave blank to use default institution pattern"
                />
              </div>
            )}
          </div>

          <ResponsiveDialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className={"text-foreground"}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {editMode ? "Save Changes" : `Create ${roleSingle}`}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
