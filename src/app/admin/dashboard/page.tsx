'use client';

import { useEffect, useState } from 'react';
import { getJobs, getApplications, getAdmins } from '@/lib/storage';
import { FileText, Users, UserCog, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ jobs: 0, applications: 0, admins: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [jobs, apps, admins] = await Promise.all([
        getJobs(), getApplications(), getAdmins(),
      ]);
      setStats({ jobs: jobs.length, applications: apps.length, admins: admins.length });
      setLoading(false);
    })();
  }, []);

  const cards = [
    { label: 'Total Jobs', value: stats.jobs, icon: FileText, color: 'bg-blue-50 text-blue-600', href: '/admin/jobs' },
    { label: 'Applications', value: stats.applications, icon: Users, color: 'bg-emerald-50 text-emerald-600', href: '/admin/applications' },
    { label: 'Admins', value: stats.admins, icon: UserCog, color: 'bg-purple-50 text-purple-600', href: '/admin/admins' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Dashboard</h1>
        <p className="text-gray-500">Overview of your job portal</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                <card.icon className="w-6 h-6" />
              </div>
              <TrendingUp className="w-5 h-5 text-gray-300 group-hover:text-emerald-400 transition-colors" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {loading ? '—' : card.value}
            </div>
            <div className="text-sm text-gray-500">{card.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/jobs/new" className="px-5 py-2.5 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary-dark transition-colors">
            Post New Job
          </Link>
          <Link href="/admin/applications" className="px-5 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors">
            View Applications
          </Link>
          <Link href="/admin/admins" className="px-5 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors">
            Manage Admins
          </Link>
        </div>
      </div>
    </div>
  );
}
