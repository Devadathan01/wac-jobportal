'use client';

import { useParams, useRouter } from 'next/navigation';
import { blogs } from '@/data/blogs';
import { ArrowLeft, Calendar, Clock, User, Tag } from 'lucide-react';

export default function BlogDetailPage() {
  const params = useParams();
  const router = useRouter();
  const blog = blogs.find((b) => b.id === params.id);

  if (!blog) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Blog Post Not Found</h1>
        <p className="text-gray-500 mb-6">This article may have been removed.</p>
        <button
          onClick={() => router.push('/blog')}
          className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Back to Blog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-2 py-1"
        aria-label="Go back to previous page"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back
      </button>

      <article>
        {/* Header */}
        <div className="mb-8">
          <span className="inline-block px-3 py-1 bg-primary/5 text-primary text-sm font-medium rounded-lg mb-4">
            {blog.category}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{blog.title}</h1>
          <p className="text-lg text-gray-500 mb-6">{blog.description}</p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 pb-6 border-b border-gray-100">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-4 h-4" aria-hidden="true" />
              {blog.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <time dateTime={blog.date}>{blog.date}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" aria-hidden="true" />
              {blog.readTime}
            </span>
          </div>
        </div>

        {/* Image placeholder */}
        <div className="h-64 md:h-80 bg-linear-to-br from-primary/5 to-secondary/10 rounded-2xl flex items-center justify-center mb-10" aria-hidden="true">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center">
            <Tag className="w-10 h-10 text-primary" />
          </div>
        </div>

        {/* Content */}
        <div className="prose prose-lg max-w-none">
          {blog.content.split('\n\n').map((paragraph, i) => {
            if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
              return <h3 key={i} className="text-xl font-semibold text-gray-900 mt-8 mb-3">{paragraph.replace(/\*\*/g, '')}</h3>;
            }
            if (paragraph.includes('**')) {
              const parts = paragraph.split('**');
              return (
                <p key={i} className="text-gray-600 leading-relaxed mb-4">
                  {parts.map((part, j) =>
                    j % 2 === 1 ? <strong key={j} className="text-gray-900">{part}</strong> : part
                  )}
                </p>
              );
            }
            return <p key={i} className="text-gray-600 leading-relaxed mb-4">{paragraph}</p>;
          })}
        </div>
      </article>
    </div>
  );
}
