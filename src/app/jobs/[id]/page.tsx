'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getJob, addRecentlyViewed, isJobSaved, toggleSaveJob, addApplication } from '@/lib/storage';
import { Job } from '@/data/jobs';
import { MapPin, Clock, Building2, DollarSign, Tag, ArrowLeft, Bookmark, BookmarkCheck, Send, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', resume: '', coverLetter: '' });

  useEffect(() => {
    const id = params.id as string;
    (async () => {
      const found = await getJob(id);
      setJob(found || null);
      if (found) {
        addRecentlyViewed(found.id);
        const s = await isJobSaved(found.id);
        setSaved(s);
      }
      setLoading(false);
    })();
  }, [params.id]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (showApply) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showApply]);

  // Close modal on Escape key
  useEffect(() => {
    if (!showApply) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowApply(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showApply]);

  const handleSave = async () => {
    if (!job) return;
    const nowSaved = await toggleSaveJob(job.id);
    setSaved(nowSaved);
    toast.success(nowSaved ? 'Job saved!' : 'Job removed from saved');
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setSubmitting(true);
    const result = await addApplication({ jobId: job.id, ...form });
    if (result) {
      toast.success('Application submitted successfully!');
      setShowApply(false);
      setForm({ name: '', email: '', resume: '', coverLetter: '' });
    } else {
      toast.error('Failed to submit application');
    }
    setSubmitting(false);
  };

  const closeModal = useCallback(() => setShowApply(false), []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10" role="status" aria-label="Loading job details">
        <div className="h-8 w-32 skeleton mb-8" />
        <div className="h-10 w-2/3 skeleton mb-4" />
        <div className="h-6 w-1/3 skeleton mb-8" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-4 skeleton" style={{ width: `${90 - i * 10}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Not Found</h1>
        <p className="text-gray-500 mb-6">This job may have been removed or doesn&apos;t exist.</p>
        <button
          onClick={() => router.push('/jobs')}
          className="px-6 py-3 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Browse Jobs
        </button>
      </div>
    );
  }

  const typeColors: Record<string, string> = {
    'Full-time': 'bg-emerald-50 text-emerald-700',
    'Part-time': 'bg-blue-50 text-blue-700',
    'Contract': 'bg-amber-50 text-amber-700',
    'Remote': 'bg-purple-50 text-purple-700',
    'Internship': 'bg-pink-50 text-pink-700',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-2 py-1"
        aria-label="Go back to previous page"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back
      </button>

      <div>
        {/* Header */}
        <article className="bg-white rounded-2xl border border-gray-100 p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-linear-to-br from-primary/10 to-secondary/10 rounded-2xl flex items-center justify-center shrink-0">
                <Building2 className="w-8 h-8 text-primary" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-gray-500 text-lg">{job.company}</p>
              </div>
            </div>
            <button
              onClick={handleSave}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                saved
                  ? 'bg-primary/10 text-primary'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
              aria-label={saved ? `Remove ${job.title} from saved` : `Save ${job.title}`}
            >
              {saved ? <BookmarkCheck className="w-4 h-4" aria-hidden="true" /> : <Bookmark className="w-4 h-4" aria-hidden="true" />}
              {saved ? 'Saved' : 'Save Job'}
            </button>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <InfoBadge icon={<MapPin className="w-4 h-4" />} text={job.location} />
            <InfoBadge icon={<Clock className="w-4 h-4" />} text={job.createdAt} />
            <InfoBadge icon={<Tag className="w-4 h-4" />} text={job.category} />
            {job.salary && <InfoBadge icon={<DollarSign className="w-4 h-4" />} text={job.salary} />}
            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${typeColors[job.type] || 'bg-gray-50 text-gray-600'}`}>
              {job.type}
            </span>
          </div>

          <button
            onClick={() => setShowApply(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            Apply Now
          </button>
        </article>

        {/* Description */}
        <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
          <div className="prose prose-gray max-w-none">
            {job.description.split('\n').map((p, i) => (
              <p key={i} className="text-gray-600 leading-relaxed mb-3">{p}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Apply Modal - Fixed overlay with backdrop blur, scroll lock, Escape close */}
      {showApply && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={closeModal}
            aria-hidden="true"
          />

          {/* Modal content */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-8 animate-slide-up">
            {/* Close button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Close application form"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <h2 id="apply-modal-title" className="text-xl font-bold text-gray-900 mb-1">
              Apply for {job.title}
            </h2>
            <p className="text-sm text-gray-500 mb-6">at {job.company}</p>

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label htmlFor="apply-name" className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  id="apply-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-shadow"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label htmlFor="apply-email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="apply-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-shadow"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label htmlFor="apply-resume" className="block text-sm font-medium text-gray-700 mb-1">
                  Resume Link
                </label>
                <input
                  id="apply-resume"
                  type="url"
                  required
                  value={form.resume}
                  onChange={(e) => setForm({ ...form, resume: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-shadow"
                  placeholder="https://drive.google.com/your-resume"
                />
              </div>
              <div>
                <label htmlFor="apply-cover" className="block text-sm font-medium text-gray-700 mb-1">
                  Cover Letter
                </label>
                <textarea
                  id="apply-cover"
                  required
                  rows={4}
                  value={form.coverLetter}
                  onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent resize-none transition-shadow"
                  placeholder="Tell us why you're a great fit..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-all duration-200 disabled:opacity-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoBadge({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-lg text-sm text-gray-600">
      <span aria-hidden="true">{icon}</span>
      {text}
    </span>
  );
}
