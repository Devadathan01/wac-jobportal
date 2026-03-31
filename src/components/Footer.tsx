'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, Globe, MessageCircle, Users, Mail } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { subscribeNewsletter } from '@/lib/storage';

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');

  if (pathname.startsWith('/admin')) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const success = await subscribeNewsletter(email.trim());
    if (success) {
      toast.success('Subscribed to newsletter!');
      setEmail('');
    } else {
      toast.error('Already subscribed!');
    }
  };

  return (
    <footer className="bg-gray-900 text-gray-300" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center" aria-hidden="true">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                WAC<span className="text-primary-light">Jobs</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your trusted platform for finding the perfect job. We connect talented professionals with top companies worldwide.
            </p>
            <div className="flex items-center gap-3 mt-5" role="list" aria-label="Social links">
              <SocialIcon icon={<MessageCircle className="w-4 h-4" />} label="Message us" />
              <SocialIcon icon={<Users className="w-4 h-4" />} label="Community" />
              <SocialIcon icon={<Globe className="w-4 h-4" />} label="Website" />
              <SocialIcon icon={<Mail className="w-4 h-4" />} label="Email us" />
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label="Quick links">
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              <FooterLink href="/" label="Home" />
              <FooterLink href="/jobs" label="Browse Jobs" />
              <FooterLink href="/saved" label="Saved Jobs" />
              <FooterLink href="/blog" label="Blog" />
            </ul>
          </nav>

          {/* Resources */}
          <nav aria-label="Resources">
            <h3 className="text-white font-semibold mb-4">Resources</h3>
            <ul className="space-y-2.5">
              <FooterLink href="/blog" label="Career Tips" />
              <FooterLink href="/blog" label="Industry Trends" />
              <FooterLink href="/blog" label="Salary Guide" />
              <FooterLink href="/blog" label="Interview Prep" />
            </ul>
          </nav>

          {/* Newsletter */}
          <div>
            <h3 className="text-white font-semibold mb-4">Stay Updated</h3>
            <p className="text-sm text-gray-400 mb-4">
              Get the latest job postings and career tips delivered to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2" aria-label="Newsletter subscription">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address for newsletter"
                className="flex-1 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-shadow"
                required
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary-dark transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} WAC Job Portal. All rights reserved. Built with Next.js & Tailwind CSS.
          </p>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button
      className="w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      aria-label={label}
      role="listitem"
    >
      <span aria-hidden="true">{icon}</span>
    </button>
  );
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link href={href} className="text-sm text-gray-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
        {label}
      </Link>
    </li>
  );
}
