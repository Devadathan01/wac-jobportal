'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCountUp, useScrollReveal } from '@/lib/useGsap';

export default function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const heroRef = useScrollReveal<HTMLDivElement>({ y: 20, duration: 0.7, triggerStart: 'top 100%' });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/jobs?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/jobs');
    }
  };

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-indigo-600 via-primary to-purple-700">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10" aria-hidden="true">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-white rounded-full blur-3xl" />
      </div>

      <div ref={heroRef} className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            Find Your{' '}
            <span className="bg-clip-text text-transparent bg-linear-to-r from-amber-300 to-yellow-200">
              Dream Job
            </span>
          </h1>
          <p className="text-lg md:text-xl text-indigo-100 mb-10">
            Discover thousands of job opportunities from top companies. Your next career move starts here.
          </p>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
            role="search"
            aria-label="Job search"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Job title, keyword, or company..."
                aria-label="Search jobs by title, keyword, or company"
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white text-gray-900 placeholder-gray-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30 shadow-xl text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-4 bg-amber-400 hover:bg-amber-300 text-gray-900 font-semibold rounded-2xl transition-all duration-200 active:scale-95 shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50"
            >
              Search Jobs
            </button>
          </form>

          {/* Animated Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 mt-12">
            <AnimatedStat end={1200} suffix="+" label="Active Jobs" />
            <AnimatedStat end={500} suffix="+" label="Companies" />
            <AnimatedStat end={10000} suffix="+" label="Applicants" />
          </div>
        </div>
      </div>
    </section>
  );
}

function AnimatedStat({ end, suffix, label }: { end: number; suffix: string; label: string }) {
  const countRef = useCountUp(end, { duration: 0.8, suffix });

  return (
    <div className="text-center">
      <div className="text-2xl md:text-3xl font-bold text-white">
        <span ref={countRef}>0</span>
      </div>
      <div className="text-sm text-indigo-200 mt-1">{label}</div>
    </div>
  );
}
