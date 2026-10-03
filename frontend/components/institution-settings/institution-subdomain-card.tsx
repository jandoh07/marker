"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateSubdomainSchema,
  type UpdateSubdomainInput,
} from "@marker/shared";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useInstitution, useChangeSubdomain } from "@/hooks/use-institution";
import { AlertTriangle, Globe, Loader2 } from "lucide-react";

export function InstitutionSubdomainCard() {
  const { data: institution } = useInstitution();
  const changeSubdomain = useChangeSubdomain();
  const [rootDomain, setRootDomain] = useState("localhost:3000");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const envRoot = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
      if (envRoot) {
        setRootDomain(envRoot);
      } else {
        const parts = window.location.host.split(".");
        if (parts.length > 1) {
          setRootDomain(parts.slice(1).join("."));
        } else {
          setRootDomain(window.location.host);
        }
      }
    }
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UpdateSubdomainInput>({
    resolver: zodResolver(updateSubdomainSchema),
    defaultValues: {
      newSubdomain: "",
      currentPassword: "",
    },
  });

  const watchedSubdomain = watch("newSubdomain");

  useEffect(() => {
    if (institution?.subdomain) {
      reset({
        newSubdomain: institution.subdomain,
        currentPassword: "",
      });
    }
  }, [institution?.subdomain, reset]);

  const onSubmit = (data: UpdateSubdomainInput) => {
    changeSubdomain.mutate(data, {
      onSuccess: () => {
        reset({
          newSubdomain: data.newSubdomain,
          currentPassword: "",
        });
      },
    });
  };

  const handleDiscard = () => {
    reset({
      newSubdomain: institution?.subdomain || "",
      currentPassword: "",
    });
  };

  const hasSubdomainChanged =
    Boolean(watchedSubdomain) && watchedSubdomain !== institution?.subdomain;

  return (
    <Card className="mb-6 border-amber-500/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-amber-500" />
          <CardTitle>Institution Subdomain</CardTitle>
        </div>
        <CardDescription>
          Customize the unique web address used by your staff and students to
          access Marker.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-5">
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-amber-400 dark:text-amber-200">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm">Critical Routing Notice</p>
              <p>
                Changing your subdomain will update all tenant URLs and
                immediately revoke active sessions for all institution members.
                You will be redirected to the new address to log in again.
              </p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Subdomain Slug
            </label>
            <div className="flex rounded-md shadow-xs">
              <Input
                {...register("newSubdomain")}
                placeholder="northwind"
                className="rounded-r-none focus-visible:z-10"
                disabled={changeSubdomain.isPending}
              />
              <span className="inline-flex items-center rounded-r-md border border-l-0 border-input bg-card-foreground px-3 text-xs text-card select-none">
                .{rootDomain}
              </span>
            </div>
            {errors.newSubdomain && (
              <p className="text-sm text-destructive mt-1">
                {errors.newSubdomain.message}
              </p>
            )}
            <p className="text-xs text-card-foreground/70 mt-1.5">
              Only lowercase letters, numbers, and hyphens (2–63 characters).
            </p>
          </div>

          {hasSubdomainChanged && (
            <div className="pt-3 border-t space-y-1.5">
              <label className="text-sm font-medium block">
                Confirm Admin Password
              </label>
              <Input
                type="password"
                {...register("currentPassword")}
                placeholder="Enter your current password"
                disabled={changeSubdomain.isPending}
              />
              {errors.currentPassword && (
                <p className="text-sm text-destructive mt-1">
                  {errors.currentPassword.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Your current administrator password is required to authorize a
                subdomain migration.
              </p>
            </div>
          )}
        </CardContent>

        {isDirty && (
          <CardFooter className="flex justify-end gap-3 mt-4 bg-muted/20">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!isDirty || isSubmitting || changeSubdomain.isPending}
              onClick={handleDiscard}
            >
              Discard
            </Button>
            <Button
              type="submit"
              size="sm"
              variant="default"
              disabled={
                !isDirty ||
                !hasSubdomainChanged ||
                isSubmitting ||
                changeSubdomain.isPending
              }
            >
              {isSubmitting || changeSubdomain.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating Subdomain...
                </>
              ) : (
                "Change Subdomain"
              )}
            </Button>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
