'use client';

import { useState } from 'react';
import Link from 'next/link';
import HTMLDisplay from '@/components/HTMLDisplay';

export function FeaturedImage({ image, title }) {
  const [imageLoaded, setImageLoaded] = useState(true);

  const handleImageError = () => {
    setImageLoaded(false);
  };

  return imageLoaded ? (
    <div className="mb-8 -mx-4 md:mx-0">
      <img
        src={image}
        alt={title}
        className="w-full h-96 object-cover rounded-lg"
        onError={handleImageError}
      />
    </div>
  ) : null;
}

export function ArticleContentSection({ article }) {
  return (
    <div className="prose prose-lg max-w-none mb-12 text-gray-800">
      {article.content ? (
        <HTMLDisplay content={article.content} />
      ) : (
        <p>{article.excerpt}</p>
      )}
    </div>
  );
}

export function RelatedArticles({ newsData, currentArticleSlug }) {
  const [failedImages, setFailedImages] = useState(new Set());

  const handleImageError = (slug) => {
    setFailedImages(prev => new Set(prev).add(slug));
  };

  if (!newsData?.articles || newsData.articles.length <= 1) {
    return null;
  }

  return (
    <div className="border-t border-gray-200 pt-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Articles</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {newsData.articles
          .filter((a) => a.slug !== currentArticleSlug)
          .slice(0, 2)
          .map((relatedArticle, index) => (
            <Link key={index} href={`/news/${relatedArticle.slug}`}>
              <div className="block p-4 border border-gray-200 hover:bg-gray-50 transition-colors bg-white cursor-pointer">
                {relatedArticle.image && !failedImages.has(relatedArticle.slug) && (
                  <div className="mb-4 h-32 overflow-hidden">
                    <img
                      src={relatedArticle.image}
                      alt={relatedArticle.title}
                      className="w-full h-full object-cover"
                      onError={() => handleImageError(relatedArticle.slug)}
                    />
                  </div>
                )}
                <h3 className="font-semibold text-gray-900 hover:text-blue-700 line-clamp-2">
                  {relatedArticle.title}
                </h3>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(relatedArticle.date).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </Link>
          ))}
      </div>
    </div>
  );
}
