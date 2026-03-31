'use client';

import { useEffect, useState } from 'react';
import Hero from '@/components/Hero';
import JobCard from '@/components/JobCard';
import { JobCardSkeletonGrid } from '@/components/Skeleton';
import { getJobs } from '@/lib/storage';
import { Job } from '@/data/jobs';
import { blogs } from '@/data/blogs';
import Link from 'next/link';
import { ArrowRight, Code, Palette, BarChart3, Megaphone, Users, Database, Calendar, User, Tag } from 'lucide-react';
import { useScrollReveal } from '@/lib/useGsap';

const categories = [
  { name: 'Engineering', icon: Code, color: 'bg-blue-50 text-blue-600' },
  { name: 'Design', icon: Palette, color: 'bg-pink-50 text-pink-600' },
  { name: 'Data', icon: BarChart3, color: 'bg-emerald-50 text-emerald-600' },
  { name: 'Marketing', icon: Megaphone, color: 'bg-amber-50 text-amber-600' },
  { name: 'Management', icon: Users, color: 'bg-purple-50 text-purple-600' },
  { name: 'All Jobs', icon: Database, color: 'bg-gray-50 text-gray-600' },
];

export default function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const jobsSectionRef = useScrollReveal<HTMLDivElement>({ y: 24, duration: 0.6, triggerStart: 'top 92%' });
  const blogSectionRef = useScrollReveal<HTMLDivElement>({ y: 24, duration: 0.6, triggerStart: 'top 92%' });
  const ctaRef = useScrollReveal<HTMLDivElement>({ y: 30, duration: 0.7, triggerStart: 'top 90%' });

  useEffect(() => {
    getJobs().then((data) => {
      setJobs(data.slice(0, 6));
      setLoading(false);
    });
  }, []);

  const featuredBlogs = blogs.slice(0, 3);

  return (
    <>
      <Hero />

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" aria-labelledby="categories-heading">
        <div className="text-center mb-10">
          <h2 id="categories-heading" className="text-3xl font-bold text-gray-900 mb-3">Browse by Category</h2>
          <p className="text-gray-500">Explore jobs across different fields and industries</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.name === 'All Jobs' ? '/jobs' : `/jobs?category=${encodeURIComponent(cat.name)}`}
              className="group flex flex-col items-center gap-3 p-6 bg-white rounded-2xl border border-gray-100 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${cat.color} group-hover:scale-110 transition-transform duration-300`}>
                <cat.icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <span className="text-sm font-medium text-gray-700">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Jobs */}
      <section className="bg-gray-50/50 py-16" aria-labelledby="latest-jobs-heading">
        <div ref={jobsSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 id="latest-jobs-heading" className="text-3xl font-bold text-gray-900 mb-2">Latest Jobs</h2>
              <p className="text-gray-500">Fresh opportunities added recently</p>
            </div>
            <Link href="/jobs" className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-primary hover:bg-primary/5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              View All Jobs <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          {loading ? <JobCardSkeletonGrid count={6} /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => <JobCard key={job.id} job={job} />)}
            </div>
          )}
          <div className="text-center mt-10 sm:hidden">
            <Link href="/jobs" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors">
              View All Jobs <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Blog Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" aria-labelledby="blog-heading">
        <div ref={blogSectionRef}>
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 id="blog-heading" className="text-3xl font-bold text-gray-900 mb-2">Career Insights</h2>
              <p className="text-gray-500">Tips and trends to boost your career</p>
            </div>
            <Link href="/blog" className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-primary hover:bg-primary/5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              View All Articles <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredBlogs.map((blog) => (
              <Link key={blog.id} href={`/blog/${blog.id}`} className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                <div className="h-44 bg-linear-to-br from-primary/5 to-secondary/10 flex items-center justify-center" aria-hidden="true">
                  <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Tag className="w-7 h-7 text-primary" />
                  </div>
                </div>
                <div className="p-6">
                  <span className="inline-block px-3 py-1 bg-primary/5 text-primary text-xs font-medium rounded-lg mb-3">{blog.category}</span>
                  <h3 className="text-base font-semibold text-gray-900 mb-2 group-hover:text-primary transition-colors duration-200 line-clamp-2">{blog.title}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{blog.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="inline-flex items-center gap-1"><User className="w-3.5 h-3.5" aria-hidden="true" />{blog.author}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" aria-hidden="true" /><time dateTime={blog.date}>{blog.date}</time></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10 sm:hidden">
            <Link href="/blog" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors">
              View All Articles <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div ref={ctaRef} className="bg-linear-to-br from-primary to-purple-700 rounded-3xl p-10 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Take the Next Step?</h2>
          <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">Browse thousands of job opportunities from top companies and find the perfect role for your career.</p>
          <Link href="/jobs" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary font-semibold rounded-2xl hover:bg-gray-50 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30">
            Explore All Jobs <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
