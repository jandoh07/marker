import Image from "next/image";

type InstitutionBrandProps = {
  name: string;
  logoUrl?: string | null;
};

export function InstitutionBrand({ name, logoUrl }: InstitutionBrandProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 px-2 py-1.5">
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={`${name} logo`}
          className="h-8 w-8 shrink-0 rounded-md object-contain"
        />
      ) : (
        <div className="flex shrink-0 items-center justify-center rounded-md text-lg font-semibold truncate">
          {name}
        </div>
      )}
    </div>
  );
}
