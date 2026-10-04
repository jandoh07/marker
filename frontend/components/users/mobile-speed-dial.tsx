"use client";

import React, { useState } from "react";
import { Plus, Upload, X } from "lucide-react";

interface MobileSpeedDialProps {
  roleSingle: "Lecturer" | "Student";
  onAdd: () => void;
  onBulkImport: () => void;
}

export function MobileSpeedDial({
  roleSingle,
  onAdd,
  onBulkImport,
}: MobileSpeedDialProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="md:hidden fixed bottom-22 right-6 z-50 pointer-events-none">
      {isExpanded && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-[1px] z-40 animate-in fade-in-0 duration-200 pointer-events-auto"
          onClick={() => setIsExpanded(false)}
        />
      )}
      <div className="relative z-50 flex flex-col items-end">
        <div
          className={`absolute bottom-18 right-0 flex flex-col items-end gap-3 transition-all duration-300 ease-out ${
            isExpanded
              ? "opacity-100 translate-y-0 pointer-events-auto visible"
              : "opacity-0 translate-y-4 pointer-events-none invisible"
          }`}
        >
          <button
            onClick={() => {
              setIsExpanded(false);
              onBulkImport();
            }}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <span className="bg-card text-card-foreground text-sm font-medium px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md">
              Bulk Import
            </span>
            <div className="h-12 w-12 rounded-full bg-sidebar text-sidebar-foreground shadow-lg flex items-center justify-center hover:bg-sidebar/80 transition-colors active:scale-95">
              <Upload className="h-5 w-5" />
            </div>
          </button>

          <button
            onClick={() => {
              setIsExpanded(false);
              onAdd();
            }}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <span className="bg-card text-card-foreground text-sm font-medium px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md">
              Add {roleSingle}
            </span>
            <div className="h-12 w-12 rounded-full bg-card text-card-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-colors active:scale-95">
              <Plus className="h-5 w-5" />
            </div>
          </button>
        </div>

        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className={`h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-xl flex items-center justify-center transition-all duration-300 active:scale-95 cursor-pointer hover:shadow-2xl pointer-events-auto ${
            isExpanded ? "rotate-45 bg-destructive" : "rotate-0"
          }`}
        >
          <Plus className="size-7" />
        </button>
      </div>
    </div>
  );
}
