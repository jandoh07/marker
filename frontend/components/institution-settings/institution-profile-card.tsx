"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateInstitutionNameSchema,
  type UpdateInstitutionNameInput,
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
import {
  useInstitution,
  useUpdateInstitutionName,
  useUploadInstitutionLogo,
  useDeleteInstitutionLogo,
} from "@/hooks/use-institution";
import { Loader2, Upload, Trash2, Building2 } from "lucide-react";
import { toast } from "@/components/ui/toast";
import Image from "next/image";

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
];

export function InstitutionProfileCard() {
  const { data: institution, isLoading } = useInstitution();
  const updateName = useUpdateInstitutionName();
  const uploadLogo = useUploadInstitutionLogo();
  const deleteLogo = useDeleteInstitutionLogo();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UpdateInstitutionNameInput>({
    resolver: zodResolver(updateInstitutionNameSchema),
    defaultValues: {
      name: "",
    },
  });

  const watchedName = watch("name");
  const isNameChanged =
    institution?.name !== undefined && watchedName !== institution?.name;
  const isFormDirty = isDirty || isNameChanged;

  useEffect(() => {
    if (institution?.name) {
      reset({ name: institution.name });
    }
  }, [institution?.name, reset]);

  const onNameSubmit = (data: UpdateInstitutionNameInput) => {
    updateName.mutate(data, {
      onSuccess: () => {
        reset(data);
      },
    });
  };

  const handleDiscard = () => {
    reset({ name: institution?.name || "" });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      toast.add({
        title: "Invalid file type",
        description: "Allowed formats are PNG, JPEG, WebP, and SVG.",
        type: "error",
      });
      return;
    }

    if (file.size > MAX_LOGO_SIZE_BYTES) {
      toast.add({
        title: "File too large",
        description: "Logo file size must be 2MB or less.",
        type: "error",
      });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    uploadLogo.mutate(file, {
      onSuccess: () => {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      },
      onError: () => {
        setPreviewUrl(null);
      },
    });
  };

  const handleDeleteLogo = () => {
    deleteLogo.mutate(undefined, {
      onSuccess: () => {
        setPreviewUrl(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      },
    });
  };

  const rawLogoUrl = previewUrl || institution?.logoUrl;
  const displayLogoUrl = rawLogoUrl
    ? rawLogoUrl.replace("//minio:", "//localhost:")
    : null;

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Institution Profile & Branding</CardTitle>
        <CardDescription>
          Update your institution&apos;s display name and brand logo across the
          portal.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onNameSubmit)}>
        <CardContent className="space-y-6">
          <div>
            <label className="text-sm font-medium mb-2 block text-center md:text-left">
              Institution Logo
            </label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative flex h-20 w-40 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted/10 mx-auto md:mx-0">
                {displayLogoUrl ? (
                  <Image
                    src={displayLogoUrl}
                    width="160"
                    height="80"
                    alt="Institution Logo"
                    className="h-full w-full object-contain p-1"
                  />
                ) : (
                  <p>No logo uploaded</p>
                )}
                {(uploadLogo.isPending || deleteLogo.isPending) && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-xs">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={uploadLogo.isPending || deleteLogo.isPending}
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadLogo.isPending || deleteLogo.isPending}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {displayLogoUrl ? "Change Logo" : "Upload Logo"}
                  </Button>

                  {displayLogoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      disabled={uploadLogo.isPending || deleteLogo.isPending}
                      onClick={handleDeleteLogo}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove Logo
                    </Button>
                  )}
                </div>
                <p className="text-xs text-card-foreground/70">
                  PNG, JPEG, WebP, or SVG. Maximum file size 2MB.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t">
            <label className="text-sm font-medium mb-1 block">
              Institution Name
            </label>
            <Input
              {...register("name")}
              placeholder="e.g. Northwind Academy"
              disabled={isLoading || updateName.isPending}
            />
            {errors.name && (
              <p className="text-sm text-destructive mt-1">
                {errors.name.message}
              </p>
            )}
          </div>
        </CardContent>

        {isFormDirty && (
          <CardFooter className="flex justify-end gap-3 mt-4 bg-muted/20">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!isFormDirty || isSubmitting || updateName.isPending}
              onClick={handleDiscard}
            >
              Discard
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!isFormDirty || isSubmitting || updateName.isPending}
            >
              {isSubmitting || updateName.isPending ? (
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
