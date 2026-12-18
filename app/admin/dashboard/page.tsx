import LiveOverview from '@/components/admin/LiveOverview';
import { getDbData } from '@/lib/db';
import Sidebar from '@/components/admin/Sidebar';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const revalidate = 0;

export default function AdminDashboardPage() {
  const data = getDbData();


  return (
    <div className="flex min-h-screen bg-dark-bg text-gray-100">
      <Sidebar />
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Overview Dashboard</h1>
            <p className="text-sm text-gray-400">Welcome back, {data.about.name}. Manage your entire portfolio dynamically.</p>
          </div>
        </div>

        <LiveOverview />

        {/* Quick Management Links */}
        <div className="glass-panel rounded-3xl p-6 border-white/10 space-y-4">
          <h2 className="text-lg font-bold text-white">Content Management Modules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              href="/admin/dashboard/messages"
              className="p-4 rounded-2xl bg-brand-500/10 border border-brand-500/30 hover:border-brand-cyan flex items-center justify-between text-sm font-semibold text-white hover:text-brand-cyan transition-colors"
            >
              <span>View Received Messages</span>
              <ArrowRight className="w-4 h-4 text-brand-cyan" />
            </Link>
            <Link
              href="/admin/dashboard/projects"
              className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-500/40 flex items-center justify-between text-sm font-semibold text-white hover:text-brand-cyan transition-colors"
            >
              <span>Manage Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/dashboard/skills"
              className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-500/40 flex items-center justify-between text-sm font-semibold text-white hover:text-brand-cyan transition-colors"
            >
              <span>Manage Skills</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/dashboard/certificates"
              className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-500/40 flex items-center justify-between text-sm font-semibold text-white hover:text-brand-cyan transition-colors"
            >
              <span>Manage Certificates</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/dashboard/achievements"
              className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-500/40 flex items-center justify-between text-sm font-semibold text-white hover:text-brand-cyan transition-colors"
            >
              <span>Manage Achievements</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/dashboard/gallery"
              className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-500/40 flex items-center justify-between text-sm font-semibold text-white hover:text-brand-cyan transition-colors"
            >
              <span>Manage Photo Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/dashboard/about"
              className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-500/40 flex items-center justify-between text-sm font-semibold text-white hover:text-brand-cyan transition-colors"
            >
              <span>Edit Bio & Profile Info</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}
