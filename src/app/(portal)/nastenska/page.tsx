import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Header from "@/components/layout/Header";
import PostCard from "@/components/nastenska/PostCard";
import PostCategoryFilter from "@/components/nastenska/PostCategoryFilter";
import NewPostButton from "@/components/nastenska/NewPostButton";

export const metadata: Metadata = { title: "Nástěnka" };

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ kategorie?: string; hledat?: string }>;
}

export default async function NastenskaPage({ searchParams }: Props) {
  const session = await auth();
  const params = await searchParams;

  const posts = await prisma.post.findMany({
    where: {
      ...(params.kategorie && params.kategorie !== "vse" ? { category: params.kategorie as never } : {}),
      ...(params.hledat ? {
        OR: [
          { title: { contains: params.hledat, mode: "insensitive" } },
          { content: { contains: params.hledat, mode: "insensitive" } },
        ],
      } : {}),
    },
    include: {
      author: { select: { id: true, name: true, avatar: true, position: true } },
      attachments: true,
      _count: { select: { comments: true } },
    },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
  });

  const canPost = session?.user && ["ADMIN", "MANAGER"].includes((session.user as { role?: string }).role ?? "");

  return (
    <>
      <Header
        title="Nástěnka"
        user={session?.user}
        actions={canPost ? <NewPostButton /> : undefined}
      />
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Filtrování */}
          <PostCategoryFilter currentCategory={params.kategorie} search={params.hledat} />

          {/* Příspěvky */}
          {posts.length === 0 ? (
            <div className="card p-12 text-center">
              <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
              <p className="text-gray-500">Žádné příspěvky nenalezeny</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
