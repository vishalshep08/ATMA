'use client';

import Link from 'next/link';

export function NewsArticleCard({ article, index }) {
  return (
    <Link href={`/news/${article.slug}`}>
      <div className="block p-3 rounded-lg border border-gray-200 bg-white hover:bg-red-50 hover:border-red-500 transition-all duration-200 group">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-medium text-red-600 group-hover:text-red-700 mb-1 line-clamp-1">
              {article.title}
            </h3>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">
                {new Date(article.date).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </p>
              {article.category && (
                <span className="inline-block text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded font-medium">
                  {article.category}
                </span>
              )}
            </div>
          </div>
          <svg
            className="w-4 h-4 text-gray-400 group-hover:text-red-600 transition-colors shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    </Link>
  );
}
