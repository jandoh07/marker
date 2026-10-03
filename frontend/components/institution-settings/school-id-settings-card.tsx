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
import { Loader2, Hash } from "lucide-react";

const schoolIdFormSchema = z.object({
  generateSchoolId: z.boolean(),
  schoolIdPattern: z.string().min(1, "Pattern cannot be empty"),
  schoolIdZeroPad: z.number().int().min(0).max(10),
});

type SchoolIdFormData = z.infer<typeof schoolIdFormSchema>;

export function SchoolIdSettingsCard() {
  const { data: settings, isLoading } = useInstitutionSettings();
  const updateSettings = useUpdateInstitutionSettings();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SchoolIdFormData>({
    resolver: zodResolver(schoolIdFormSchema),
    defaultValues: {
      generateSchoolId: true,
      schoolIdPattern: "{yearPrefix}{seq}",
      schoolIdZeroPad: 4,
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        generateSchoolId: settings.generateSchoolId,
        schoolIdPattern: settings.schoolIdPattern,
        schoolIdZeroPad: settings.schoolIdZeroPad,
      });
    }
  }, [settings, reset]);

  const generateSchoolId = watch("generateSchoolId");

  const onSubmit = (data: SchoolIdFormData) => {
    updateSettings.mutate(data, {
      onSuccess: () => {
        reset(data);
      },
    });
  };

  const handleDiscard = () => {
    if (settings) {
      reset({
        generateSchoolId: settings.generateSchoolId,
        schoolIdPattern: settings.schoolIdPattern,
        schoolIdZeroPad: settings.schoolIdZeroPad,
      });
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Hash className="h-5 w-5 text-primary" />
          <CardTitle>School ID Generation</CardTitle>
        </div>
        <CardDescription>
          Configure how student and staff School IDs are automatically generated
          when new users are created.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium">Auto-generate School IDs</h4>
              <p className="text-sm text-card-foreground/70">
                Automatically assign a formatted identifier if left blank during
                user registration or bulk import.
              </p>
            </div>
            <Switch
              checked={generateSchoolId}
              onCheckedChange={(checked) =>
                setValue("generateSchoolId", checked, { shouldDirty: true })
              }
              disabled={isLoading || updateSettings.isPending}
            />
          </div>

          {generateSchoolId && (
            <div className="space-y-4 pt-4 border-t">
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Pattern Template
                </label>
                <Input
                  {...register("schoolIdPattern")}
                  placeholder="{yearPrefix}{seq}"
                  disabled={isLoading || updateSettings.isPending}
                />
                <p className="text-xs text-card-foreground/70 mt-2">
                  Available tokens:{" "}
                  <code className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded text-xs font-mono">
                    &#123;year&#125;
                  </code>
                  ,{" "}
                  <code className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded text-xs font-mono">
                    &#123;yearPrefix&#125;
                  </code>
                  ,{" "}
                  <code className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded text-xs font-mono">
                    &#123;seq&#125;
                  </code>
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
                  min={0}
                  max={10}
                  disabled={isLoading || updateSettings.isPending}
                />
                <p className="text-xs text-card-foreground/70 mt-1">
                  How many leading zeros to pad the sequence number with (e.g. 4
                  pads sequence 1 to 0001).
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
