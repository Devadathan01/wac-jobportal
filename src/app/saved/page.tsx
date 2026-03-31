'use client';

import { useEffect, useState, useCallback } from 'react';
import { getSavedJobs, getJobs, getRecentlyViewed } from '@/lib/storage';
import { Job } from '@/data/jobs';
import JobCard from '@/components/JobCard';
import { JobCardSkeletonGrid } from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { Bookmark, Clock } from 'lucide-react';

export default function SavedJobsPage() {
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'saved' | 'recent'>('saved');

  const refreshData = useCallback(async () => {
    const [jobs, saved] = await Promise.all([getJobs(), getSavedJobs()]);
    setAllJobs(jobs);
    setSavedIds(saved);
    setRecentIds(getRecentlyViewed());
  }, []);

  useEffect(() => {
    refreshData().then(() => setLoading(false));
  }, [refreshData]);

  const handleSaveChange = useCallback(async () => {
    const saved = await getSavedJobs();
    setSavedIds(saved);
  }, []);

  const savedJobs = allJobs.filter((j) => savedIds.includes(j.id));
  const recentJobs = recentIds
    .map((id) => allJobs.find((j) => j.id === id))
    .filter((j): j is Job => j !== undefined);

  const currentJobs = tab === 'saved' ? savedJobs : recentJobs;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Jobs</h1>
      <p className="text-gray-500 mb-8">Your saved and recently viewed jobs</p>

      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit mb-8">
        <button
          onClick={() => setTab('saved')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'saved' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Saved ({savedJobs.length})
        </button>
        <button
          onClick={() => setTab('recent')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'recent' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clock className="w-4 h-4" />
          Recently Viewed ({recentJobs.length})
        </button>
      </div>

      {loading ? (
        <JobCardSkeletonGrid count={6} />
      ) : currentJobs.length === 0 ? (
        <EmptyState
          title={tab === 'saved' ? 'No saved jobs yet' : 'No recently viewed jobs'}
          description={
            tab === 'saved'
              ? 'Bookmark jobs you\'re interested in and they\'ll show up here.'
              : 'Jobs you view will appear here for quick access.'
          }
          icon={tab === 'saved' ? <Bookmark className="w-8 h-8 text-gray-400" /> : <Clock className="w-8 h-8 text-gray-400" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentJobs.map((job) => (
            <JobCard key={job.id} job={job} onSaveChange={handleSaveChange} />
          ))}
        </div>
      )}
    </div>
  );
}
