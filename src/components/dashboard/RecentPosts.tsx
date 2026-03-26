import Link from "next/link";
import { formatRelativeTime, getInitials, cn } from "@/lib/utils";
import type { Post } from "@/types";

interface Props {
  posts: Post[];
}

const CATEGORY_COLORS: Record<string, string> = {
  GENERAL: "bg-gray-100 text-gray-700",
  IMPORTANT: "bg-red-100 text-red-700",
  EVENT: "bg-purple-100 text-purple-700",
  IT: "bg-blue-100 text-blue-700",
  HR: "bg-green-100 text-green-700",
};

const CATEGORY_LABELS: Record<string, string> = {
  GENERAL: "Obecné",
  IMPORTANT: "Důležité",
  EVENT: "Akce",
  IT: "IT",
  HR: "HR",
};

export default function RecentPosts({ posts }: Props) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Připnutá oznámení</h3>
        <Link href="/nastenska" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
          Na nástěnku →
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">Žádná připnutá oznámení</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/nastenska/${post.id}`}
              className="block p-4 rounded-lg border border-gray-100 hover:border-brand-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={cn("badge", CATEGORY_COLORS[post.category])}>
                  {CATEGORY_LABELS[post.category]}
                </span>
                {post.pinned && (
                  <svg className="w-3.5 h-3.5 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                  </svg>
                )}
              </div>
              <h4 className="font-medium text-gray-900 text-sm line-clamp-2 mb-2">{post.title}</h4>
              <p className="text-xs text-gray-500 line-clamp-2 mb-3">{post.content}</p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center">
                  {getInitials(post.author.name)}
                </div>
                <span className="text-xs text-gray-400">{post.author.name}</span>
                <span className="text-xs text-gray-300 ml-auto">{formatRelativeTime(post.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
