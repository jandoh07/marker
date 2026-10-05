"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  deleteInstitutionSchema,
  type DeleteInstitutionInput,
} from "@marker/shared";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useInstitution, useDeleteInstitution } from "@/hooks/use-institution";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

export function DeleteInstitutionCard() {
  const { data: institution } = useInstitution();
  const deleteMutation = useDeleteInstitution();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<DeleteInstitutionInput>({
    resolver: zodResolver(deleteInstitutionSchema),
    defaultValues: {
      confirmationSubdomain: "",
      password: "",
    },
  });

  const watchedSubdomain = watch("confirmationSubdomain");
  const watchedPassword = watch("password");

  const isSubdomainMatch =
    Boolean(institution?.subdomain) &&
    watchedSubdomain.trim().toLowerCase() ===
      institution?.subdomain.trim().toLowerCase();

  const canSubmit =
    isSubdomainMatch &&
    Boolean(watchedPassword?.trim()) &&
    !deleteMutation.isPending;

  const handleOpenDialog = () => {
    reset({
      confirmationSubdomain: "",
      password: "",
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (data: DeleteInstitutionInput) => {
    try {
      await deleteMutation.mutateAsync({
        confirmationSubdomain: data.confirmationSubdomain.trim(),
        password: data.password,
      });
      setIsDialogOpen(false);
    } catch {
      // Error handling and toast are handled in the useDeleteInstitution mutation hook
    }
  };

  return (
    <>
      <Card className="border-destructive/40 bg-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive text-white">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-destructive font-semibold">
                Danger Zone
              </CardTitle>
              <CardDescription className="text-card-foreground/70">
                Irreversible actions for this institution workspace
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-card-foreground/90">
            <p className="font-semibold text-destructive mb-1">
              Delete Institution Workspace
            </p>
            <p className="text-xs leading-relaxed text-card-foreground/70">
              Once you delete this institution, all data including enrolled
              students, lecturers, course offerings, assignments, quizzes,
              submissions, grades, and uploaded files will be permanently
              erased. There is no way to recover this data.
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center border-t border-destructive/20 pt-4 bg-muted/15">
          <span className="text-xs text-card-foreground/80">
            Requires admin password & subdomain confirmation
          </span>
          <Button
            type="button"
            variant="destructive"
            onClick={handleOpenDialog}
            className="cursor-pointer gap-2 bg-destructive text-white hover:bg-destructive/80"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete Institution</span>
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-destructive">
              Delete Institution Workspace?
            </DialogTitle>
            <DialogDescription className="text-xs text-card-foreground/70 leading-relaxed">
              This action <strong className="text-destructive">CANNOT</strong>{" "}
              be undone. To confirm deletion of{" "}
              <strong>{institution?.name}</strong>, please complete the two
              steps below.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label
                htmlFor="confirm-subdomain"
                className="text-xs font-semibold text-card-foreground/80 block"
              >
                1. Type the subdomain{" "}
                <span className="font-mono text-destructive select-all">
                  {institution?.subdomain}
                </span>{" "}
                to confirm:
              </label>
              <Input
                id="confirm-subdomain"
                placeholder={institution?.subdomain || "subdomain"}
                autoComplete="off"
                {...register("confirmationSubdomain")}
                className="bg-card text-card-foreground text-sm font-mono"
              />
              {errors.confirmationSubdomain && (
                <p className="text-xs text-destructive">
                  {errors.confirmationSubdomain.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-semibold text-card-foreground/80 block"
              >
                2. Enter your administrator password:
              </label>
              <Input
                id="admin-password"
                type="password"
                placeholder="Current administrator password"
                autoComplete="current-password"
                {...register("password")}
                className="bg-card text-card-foreground text-sm"
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={deleteMutation.isPending}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={!canSubmit}
                className="cursor-pointer gap-1.5 bg-destructive text-white hover:bg-destructive/80"
              >
                {deleteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Deleting Institution...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    <span>Permanently Delete</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
