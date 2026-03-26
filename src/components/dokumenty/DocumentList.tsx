"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate, formatFileSize, cn } from "@/lib/utils";
import type { Document } from "@/types";

interface Props {
  documents: Document[];
  search?: string;
}

function FileIcon({ mimeType }: { mimeType?: string | null }) {
  if (!mimeType) return (
    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );

  if (mimeType.includes("pdf")) return (
    <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
      <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
    </svg>
  );

  if (mimeType.includes("spreadsheet") || mimeType.includes("excel") || mimeType.includes("csv")) return (
    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 24 24">
      <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
    </svg>
  );

  if (mimeType.includes("word") || mimeType.includes("document")) return (
    <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
      <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
    </svg>
  );

  return (
    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

export default function DocumentList({ documents, search }: Props) {
  const [query, setQuery] = useState(search ?? "");

  const filtered = query
    ? documents.filter((d) =>
        d.title.toLowerCase().includes(query.toLowerCase()) ||
        d.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
      )
    : documents;

  const wikis = filtered.filter((d) => d.type === "WIKI");
  const files = filtered.filter((d) => d.type === "FILE");

  return (
    <div className="space-y-5">
      {/* Vyhledávání */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Hledat dokumenty a wiki stránky..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input pl-9"
        />
      </div>

      {/* Wiki stránky */}
      {wikis.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Wiki stránky ({wikis.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {wikis.map((doc) => (
              <Link
                key={doc.id}
                href={`/dokumenty/${doc.id}`}
                className="card p-4 hover:shadow-md hover:border-brand-200 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-brand-50 rounded-lg flex-shrink-0">
                    <svg className="w-5 h-5 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 group-hover:text-brand-600 truncate">
                      {doc.title}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {doc.author.name} · {formatDate(doc.updatedAt)}
                    </div>
                    {doc.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {doc.tags.map((tag) => (
                          <span key={tag} className="badge bg-gray-100 text-gray-600 text-xs">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Soubory */}
      {files.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Soubory ({files.length})
          </h3>
          <div className="card overflow-hidden">
            <table>
              <thead>
                <tr>
                  <th>Název</th>
                  <th>Autor</th>
                  <th>Tagy</th>
                  <th>Velikost</th>
                  <th>Datum</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {files.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <FileIcon mimeType={doc.mimeType} />
                        <span className="font-medium text-gray-900">{doc.title}</span>
                      </div>
                    </td>
                    <td className="text-sm text-gray-600">{doc.author.name}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.map((tag) => (
                          <span key={tag} className="badge bg-gray-100 text-gray-600">{tag}</span>
                        ))}
                      </div>
                    </td>
                    <td className="text-sm text-gray-500">
                      {doc.size ? formatFileSize(doc.size) : "—"}
                    </td>
                    <td className="text-sm text-gray-500 whitespace-nowrap">
                      {formatDate(doc.updatedAt)}
                    </td>
                    <td>
                      {doc.url && (
                        <a
                          href={doc.url}
                          className="btn-ghost py-1 px-2 text-xs"
                          download
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Stáhnout
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="card p-12 text-center">
          <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
          <p className="text-gray-500">Žádné dokumenty nenalezeny</p>
        </div>
      )}
    </div>
  );
}
