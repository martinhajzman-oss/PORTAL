"use client";

import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { value: "vse", label: "Vše" },
  { value: "IMPORTANT", label: "Důležité" },
  { value: "GENERAL", label: "Obecné" },
  { value: "EVENT", label: "Akce" },
  { value: "IT", label: "IT" },
  { value: "HR", label: "HR" },
];

interface Props {
  currentCategory?: string;
  search?: string;
}

export default function PostCategoryFilter({ currentCategory, search }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  function navigate(kategorie: string, hledat?: string) {
    const params = new URLSearchParams();
    if (kategorie && kategorie !== "vse") params.set("kategorie", kategorie);
    if (hledat) params.set("hledat", hledat);
    router.push(`${pathname}${params.toString() ? "?" + params.toString() : ""}`);
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Vyhledávání */}
      <div className="relative flex-1 max-w-sm">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Hledat..."
          defaultValue={search}
          className="input pl-9 py-2"
          onChange={(e) => navigate(currentCategory ?? "vse", e.target.value || undefined)}
        />
      </div>

      {/* Kategorie */}
      <div className="flex gap-1.5 flex-wrap">
        {CATEGORIES.map((cat) => {
          const isActive = (!currentCategory && cat.value === "vse") || currentCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => navigate(cat.value, search)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-brand-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
