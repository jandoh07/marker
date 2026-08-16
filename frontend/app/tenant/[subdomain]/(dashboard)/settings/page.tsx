"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useInstitutionSettings,
  useUpdateInstitutionSettings,
} from "@/hooks/use-institution-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { updateInstitutionSettingsSchema } from "@marker/shared";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

type SettingsFormData = z.infer<typeof updateInstitutionSettingsSchema>;

export default function SettingsPage() {
  const { data: settings, isLoading } = useInstitutionSettings();
  const updateSettings = useUpdateInstitutionSettings();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty, isSubmitting },
    reset,
  } = useForm<SettingsFormData>({
    resolver: zodResolver(updateInstitutionSettingsSchema),
    defaultValues: {
      generateSchoolId: true,
      schoolIdPattern: "",
      schoolIdZeroPad: 4,
      passwordPattern: "",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        generateSchoolId: settings.generateSchoolId,
        schoolIdPattern: settings.schoolIdPattern,
        schoolIdZeroPad: settings.schoolIdZeroPad,
        passwordPattern: settings.passwordPattern,
      });
    }
  }, [settings, reset]);

  const generateSchoolId = watch("generateSchoolId");

  const onSubmit = (data: SettingsFormData) => {
    updateSettings.mutate(data, {
      onSuccess: () => {
        reset(data);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-1 md:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          Institution Settings
        </h1>
        <p className="text-muted-foreground mt-2">
          Manage generation patterns for passwords and school IDs.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>School ID Generation</CardTitle>
            <CardDescription>
              Configure how School IDs are automatically generated when a user
              is created.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium">
                  Auto-generate School IDs
                </h4>
                <p className="text-sm text-card-foreground/80">
                  Automatically generate a School ID if left blank during user
                  creation.
                </p>
              </div>
              <Switch
                checked={generateSchoolId}
                onCheckedChange={(checked) =>
                  setValue("generateSchoolId", checked, { shouldDirty: true })
                }
              />
            </div>

            {generateSchoolId && (
              <div className="space-y-4 pt-4 border-t">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Pattern
                  </label>
                  <Input
                    {...register("schoolIdPattern")}
                    placeholder="{yearPrefix}{seq}"
                  />
                  <p className="text-xs text-card-foreground/80 mt-1">
                    Available tokens: {"{year}"}, {"{yearPrefix}"}, {"{seq}"}
                  </p>
                  {errors.schoolIdPattern && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.schoolIdPattern.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Zero Pad Length
                  </label>
                  <Input
                    type="number"
                    {...register("schoolIdZeroPad", { valueAsNumber: true })}
                    placeholder="4"
                  />
                  <p className="text-xs text-card-foreground/80 mt-1">
                    How many zeros to pad the sequence number with (e.g. 4 makes
                    0001)
                  </p>
                  {errors.schoolIdZeroPad && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.schoolIdZeroPad.message}
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Password Generation</CardTitle>
            <CardDescription>
              Configure the default password pattern for newly created users.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div>
              <label className="text-sm font-medium mb-1 block">Pattern</label>
              <Input
                {...register("passwordPattern")}
                placeholder="ChangeMe123!"
              />
              <p className="text-xs text-card-foreground/80 mt-2">
                Available tokens: {"{firstName}"}, {"{lastName}"}, {"{email}"},{" "}
                {"{schoolId}"}, {"{year}"}, {"{seq}"}
              </p>
              {errors.passwordPattern && (
                <p className="text-sm text-destructive mt-1">
                  {errors.passwordPattern.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={!isDirty || isSubmitting || updateSettings.isPending}
          >
            {isSubmitting || updateSettings.isPending
              ? "Saving..."
              : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
