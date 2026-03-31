'use client';

import { useEffect, useState } from 'react';
import { getApplications, getJobs } from '@/lib/storage';
import { Application } from '@/lib/storage';
import { Job } from '@/data/jobs';
import { Mail, ExternalLink, Calendar, FileText, X } from 'lucide-react';
import EmptyState from '@/components/EmptyState';

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filterJobId, setFilterJobId] = useState('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getApplications(), getJobs()]).then(([apps, j]) => {
      setApplications(apps);
      setJobs(j);
      setLoading(false);
    });
  }, []);

  const filtered = filterJobId
    ? applications.filter((a) => a.jobId === filterJobId)
    : applications;

  const getJobTitle = (jobId: string) => {
    return jobs.find((j) => j.id === jobId)?.title || 'Unknown Job';
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Applications</h1>
          <p className="text-gray-500">{filtered.length} application{filtered.length !== 1 ? 's' : ''}</p>
        </div>

        <select
          value={filterJobId}
          onChange={(e) => setFilterJobId(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary bg-white"
        >
          <option value="">All Jobs</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>{j.title}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 skeleton" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="Applications will appear here when candidates apply to jobs."
          icon={<FileText className="w-8 h-8 text-gray-400" />}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Applicant</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4 hidden md:table-cell">Job</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4 hidden sm:table-cell">Date</th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900 text-sm">{app.name}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {app.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className="text-sm text-gray-600">{getJobTitle(app.jobId)}</span>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <span className="text-sm text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="text-sm text-primary hover:underline font-medium"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-detail-title"
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedApp(null)} aria-hidden="true" />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-8 animate-slide-up">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 id="app-detail-title" className="text-xl font-bold text-gray-900">{selectedApp.name}</h2>
                <p className="text-sm text-gray-500">Applied for: {getJobTitle(selectedApp.jobId)}</p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-2 hover:bg-gray-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Close details"
              >
                <X className="w-5 h-5 text-gray-400" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <InfoRow label="Email" value={selectedApp.email} />
              <InfoRow label="Applied" value={new Date(selectedApp.appliedAt).toLocaleString()} />
              <div>
                <p className="block text-sm font-medium text-gray-700 mb-1">Resume</p>
                <a
                  href={selectedApp.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  View Resume <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <div>
                <p className="block text-sm font-medium text-gray-700 mb-1">Cover Letter</p>
                <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-xl leading-relaxed">{selectedApp.coverLetter}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="block text-sm font-medium text-gray-700 mb-0.5">{label}</p>
      <p className="text-sm text-gray-600">{value}</p>
    </div>
  );
}
