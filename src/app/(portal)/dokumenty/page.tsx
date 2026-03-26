import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Header from "@/components/layout/Header";
import DocumentList from "@/components/dokumenty/DocumentList";
import FolderTree from "@/components/dokumenty/FolderTree";

export const metadata: Metadata = { title: "Dokumenty" };

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ slozka?: string; hledat?: string }>;
}

export default async function DokumentyPage({ searchParams }: Props) {
  const session = await auth();
  const params = await searchParams;

  const [documents, folders] = await Promise.all([
    prisma.document.findMany({
      where: {
        ...(params.slozka ? { folderId: params.slozka } : {}),
        ...(params.hledat ? {
          OR: [
            { title: { contains: params.hledat, mode: "insensitive" } },
            { tags: { has: params.hledat } },
          ],
        } : {}),
      },
      include: {
        author: { select: { id: true, name: true } },
        folder: { select: { id: true, name: true } },
      },
      orderBy: [{ type: "asc" }, { updatedAt: "desc" }],
    }),
    prisma.folder.findMany({
      include: {
        _count: { select: { documents: true } },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <>
      <Header
        title="Dokumenty a Wiki"
        user={session?.user}
        actions={
          <div className="flex gap-2">
            <a href="/dokumenty/nova-stranка" className="btn-secondary">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Wiki stránka
            </a>
            <a href="/dokumenty/nahrat" className="btn-primary">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Nahrát soubor
            </a>
          </div>
        }
      />
      <main className="flex-1 p-6">
        <div className="flex gap-6 h-full">
          {/* Levý panel – složky */}
          <div className="w-60 flex-shrink-0">
            <FolderTree folders={folders} currentFolderId={params.slozka} />
          </div>

          {/* Hlavní obsah */}
          <div className="flex-1 min-w-0">
            <DocumentList
              documents={documents}
              search={params.hledat}
            />
          </div>
        </div>
      </main>
    </>
  );
}
