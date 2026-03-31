'use client';

import { useState } from 'react';
import Link from 'next/link';
import { blogs } from '@/data/blogs';
import { Calendar, Clock, User, Tag } from 'lucide-react';

const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category)))];

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = activeCategory === 'All'
    ? blogs
    : blogs.filter((b) => b.category === activeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Career Blog</h1>
        <p className="text-gray-500 max-w-2xl mx-auto">
          Expert advice, industry insights, and tips to help you advance your career.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center mb-10" role="tablist" aria-label="Blog categories">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeCategory === cat
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            role="tab"
            aria-selected={activeCategory === cat}
            aria-controls="blog-grid"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Blog Grid — no GSAP, rendered statically */}
      <div id="blog-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" role="tabpanel">
        {filtered.map((blog) => (
          <Link
            key={blog.id}
            href={`/blog/${blog.id}`}
            className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {/* Image placeholder */}
            <div className="h-48 bg-linear-to-br from-primary/5 to-secondary/10 flex items-center justify-center" aria-hidden="true">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Tag className="w-8 h-8 text-primary" />
              </div>
            </div>

            <div className="p-6">
              <span className="inline-block px-3 py-1 bg-primary/5 text-primary text-xs font-medium rounded-lg mb-3">
                {blog.category}
              </span>
              <h2 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary transition-colors duration-200 line-clamp-2">
                {blog.title}
              </h2>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">{blog.description}</p>

              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  {blog.author}
                </span>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <time dateTime={blog.date}>{blog.date}</time>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {blog.readTime}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
