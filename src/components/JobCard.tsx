'use client';

import Link from 'next/link';
import { MapPin, Clock, Building2, Bookmark, BookmarkCheck } from 'lucide-react';
import { Job } from '@/data/jobs';
import { isJobSaved, toggleSaveJob } from '@/lib/storage';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface JobCardProps {
  job: Job;
  index?: number;
  onSaveChange?: (jobId: string, saved: boolean) => void;
}

const typeColors: Record<string, string> = {
  'Full-time': 'bg-emerald-50 text-emerald-700 ring-emerald-200/50',
  'Part-time': 'bg-blue-50 text-blue-700 ring-blue-200/50',
  'Contract': 'bg-amber-50 text-amber-700 ring-amber-200/50',
  'Remote': 'bg-purple-50 text-purple-700 ring-purple-200/50',
  'Internship': 'bg-pink-50 text-pink-700 ring-pink-200/50',
};

export default function JobCard({ job, index = 0, onSaveChange }: JobCardProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    isJobSaved(job.id).then(setSaved);
  }, [job.id]);

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = await toggleSaveJob(job.id);
    setSaved(nowSaved);
    toast.success(nowSaved ? 'Job saved!' : 'Job removed from saved');
    onSaveChange?.(job.id, nowSaved);
  };

  return (
    <Link
      href={`/jobs/${job.id}`}
      className="group relative block bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-xl hover:shadow-primary/8 hover:-translate-y-1.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      aria-label={`${job.title} at ${job.company} — ${job.location}, ${job.type}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-linear-to-br from-primary/10 to-secondary/10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
          <Building2 className="w-6 h-6 text-primary" aria-hidden="true" />
        </div>
        <button
          onClick={handleSave}
          className="p-2 rounded-lg hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`}
        >
          {saved ? (
            <BookmarkCheck className="w-5 h-5 text-primary" aria-hidden="true" />
          ) : (
            <Bookmark className="w-5 h-5 text-gray-300 group-hover:text-gray-400 transition-colors" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-gray-900 mb-1.5 group-hover:text-primary transition-colors duration-200 line-clamp-1">
        {job.title}
      </h3>
      <p className="text-sm text-gray-500 mb-4">{job.company}</p>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {job.location}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <time dateTime={job.createdAt}>{job.createdAt}</time>
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
        <span className={`inline-block px-3 py-1 rounded-lg text-xs font-medium ring-1 ring-inset ${typeColors[job.type] || 'bg-gray-50 text-gray-600 ring-gray-200/50'}`}>
          {job.type}
        </span>
        {job.salary && (
          <span className="text-sm font-semibold text-gray-700">{job.salary}</span>
        )}
      </div>
    </Link>
  );
}
