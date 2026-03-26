"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface Folder {
  id: string;
  name: string;
  parentId?: string | null;
  _count: { documents: number };
}

interface Props {
  folders: Folder[];
  currentFolderId?: string;
}

export default function FolderTree({ folders, currentFolderId }: Props) {
  const rootFolders = folders.filter((f) => !f.parentId);

  return (
    <div className="card p-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Složky</h3>

      <div className="space-y-0.5">
        {/* Všechny dokumenty */}
        <Link
          href="/dokumenty"
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
            !currentFolderId
              ? "bg-brand-50 text-brand-700 font-medium"
              : "text-gray-600 hover:bg-gray-50"
          )}
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <span className="flex-1">Všechny dokumenty</span>
        </Link>

        {rootFolders.map((folder) => (
          <Link
            key={folder.id}
            href={`/dokumenty?slozka=${folder.id}`}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
              currentFolderId === folder.id
                ? "bg-brand-50 text-brand-700 font-medium"
                : "text-gray-600 hover:bg-gray-50"
            )}
          >
            <svg className="w-4 h-4 flex-shrink-0 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 4H4c-1.11 0-2 .89-2 2v12a2 2 0 002 2h16a2 2 0 002-2V8c0-1.11-.89-2-2-2h-8l-2-2z" />
            </svg>
            <span className="flex-1 truncate">{folder.name}</span>
            <span className="text-xs text-gray-400">{folder._count.documents}</span>
          </Link>
        ))}
      </div>

      {/* Nová složka */}
      <button className="mt-3 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-50 hover:text-gray-600 border border-dashed border-gray-200 transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Nová složka
      </button>
    </div>
  );
}
