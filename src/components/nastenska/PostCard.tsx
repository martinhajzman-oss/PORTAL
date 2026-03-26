import Link from "next/link";
import { formatRelativeTime, getInitials, truncate, cn } from "@/lib/utils";
import type { Post } from "@/types";

interface Props {
  post: Post;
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

export default function PostCard({ post }: Props) {
  return (
    <article className={cn(
      "card p-6 transition-shadow hover:shadow-md",
      post.pinned && "border-l-4 border-l-orange-400"
    )}>
      {/* Hlavička */}
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={cn("badge", CATEGORY_COLORS[post.category])}>
              {CATEGORY_LABELS[post.category]}
            </span>
            {post.pinned && (
              <span className="badge bg-orange-50 text-orange-600">
                <svg className="w-3 h-3 mr-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                </svg>
                Připnuto
              </span>
            )}
          </div>
          <Link href={`/nastenska/${post.id}`}>
            <h2 className="text-lg font-semibold text-gray-900 hover:text-brand-600 transition-colors">
              {post.title}
            </h2>
          </Link>
        </div>
      </div>

      {/* Obsah */}
      <p className="text-gray-600 text-sm mt-3 leading-relaxed">
        {truncate(post.content, 300)}
      </p>

      {/* Přílohy */}
      {post.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {post.attachments.map((att) => (
            <a
              key={att.id}
              href={att.url}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              {att.name}
            </a>
          ))}
        </div>
      )}

      {/* Patička */}
      <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
        <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold flex items-center justify-center flex-shrink-0">
          {getInitials(post.author.name)}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-gray-700">{post.author.name}</span>
          {post.author.position && (
            <span className="text-xs text-gray-400 ml-1.5">· {post.author.position}</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {post._count.comments}
          </span>
          <span>{formatRelativeTime(post.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}
