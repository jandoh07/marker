"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Switch } from "@/components/ui/switch";
import {
  useInstitutionSettings,
  useUpdateInstitutionSettings,
} from "@/hooks/use-institution";
import { Loader2, KeyRound } from "lucide-react";

const passwordPolicyFormSchema = z.object({
  passwordPattern: z.string().min(1, "Password pattern cannot be empty"),
  allowUserPasswordChange: z.boolean(),
});

type PasswordPolicyFormData = z.infer<typeof passwordPolicyFormSchema>;

export function PasswordPolicyCard() {
  const { data: settings, isLoading } = useInstitutionSettings();
  const updateSettings = useUpdateInstitutionSettings();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PasswordPolicyFormData>({
    resolver: zodResolver(passwordPolicyFormSchema),
    defaultValues: {
      passwordPattern: "ChangeMe123!",
      allowUserPasswordChange: false,
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        passwordPattern: settings.passwordPattern,
        allowUserPasswordChange: Boolean(settings.allowUserPasswordChange),
      });
    }
  }, [settings, reset]);

  const allowUserPasswordChange = watch("allowUserPasswordChange");

  const onSubmit = (data: PasswordPolicyFormData) => {
    updateSettings.mutate(data, {
      onSuccess: () => {
        reset(data);
      },
    });
  };

  const handleDiscard = () => {
    if (settings) {
      reset({
        passwordPattern: settings.passwordPattern,
        allowUserPasswordChange: Boolean(settings.allowUserPasswordChange),
      });
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" />
          <CardTitle>Password Policy & Permissions</CardTitle>
        </div>
        <CardDescription>
          Configure the default password template for new accounts and manage
          user password self-service permissions.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          <div>
            <label className="text-sm font-medium mb-1 block">
              Default Provisioning Password Pattern
            </label>
            <Input
              {...register("passwordPattern")}
              placeholder="ChangeMe123!"
              disabled={isLoading || updateSettings.isPending}
            />
            <p className="text-xs text-muted-foreground mt-2">
              <span className="text-card-foreground/70">
                Available tokens:{" "}
              </span>
              <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">
                &#123;firstName&#125;
              </code>
              ,{" "}
              <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">
                &#123;lastName&#125;
              </code>
              ,{" "}
              <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">
                &#123;email&#125;
              </code>
              ,{" "}
              <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">
                &#123;schoolId&#125;
              </code>
              ,{" "}
              <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">
                &#123;year&#125;
              </code>
              ,{" "}
              <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">
                &#123;seq&#125;
              </code>
            </p>
            {errors.passwordPattern && (
              <p className="text-sm text-destructive mt-1">
                {errors.passwordPattern.message}
              </p>
            )}
          </div>

          <div className="pt-4 border-t flex items-center justify-between">
            <div className="space-y-0.5 pr-4">
              <h4 className="text-sm font-medium">
                Allow User Password Changes
              </h4>
              <p className="text-sm text-card-foreground/70">
                When enabled, students and lecturers can change their own
                passwords from their profile settings. If disabled, only
                administrators can reset user passwords.
              </p>
            </div>
            <Switch
              checked={allowUserPasswordChange}
              onCheckedChange={(checked) =>
                setValue("allowUserPasswordChange", checked, {
                  shouldDirty: true,
                })
              }
              disabled={isLoading || updateSettings.isPending}
              className="cursor-pointer"
            />
          </div>
        </CardContent>

        {isDirty && (
          <CardFooter className="flex justify-end gap-3 mt-4 bg-muted/20">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!isDirty || isSubmitting || updateSettings.isPending}
              onClick={handleDiscard}
            >
              Discard
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!isDirty || isSubmitting || updateSettings.isPending}
            >
              {isSubmitting || updateSettings.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
