"use client";

import { DataExportCard } from "@/components/institution-settings/data-export-card";
import { DeleteInstitutionCard } from "@/components/institution-settings/delete-institution-card";
import { InstitutionProfileCard } from "@/components/institution-settings/institution-profile-card";
import { InstitutionSubdomainCard } from "@/components/institution-settings/institution-subdomain-card";
import { PasswordPolicyCard } from "@/components/institution-settings/password-policy-card";
import { SchoolIdSettingsCard } from "@/components/institution-settings/school-id-settings-card";
import {
  useInstitution,
  useInstitutionSettings,
} from "@/hooks/use-institution";
import { Loader2 } from "lucide-react";

export default function SettingsPage() {
  const { isLoading: isInstitutionLoading } = useInstitution();
  const { isLoading: isSettingsLoading } = useInstitutionSettings();

  if (isInstitutionLoading && isSettingsLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-1 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Institution Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Manage your institution branding, web domain, ID generation templates,
          security policies, and data exports.
        </p>
      </div>

      <div className="space-y-6">
        <InstitutionProfileCard />
        <InstitutionSubdomainCard />
        <SchoolIdSettingsCard />
        <PasswordPolicyCard />
        <DataExportCard />
        <DeleteInstitutionCard />
      </div>
    </div>
  );
}
