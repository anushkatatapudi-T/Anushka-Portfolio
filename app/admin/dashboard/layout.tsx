import { isAuthorized } from '@/lib/auth';
import { redirect } from 'next/navigation';
export const dynamic = 'force-dynamic';
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!isAuthorized()) redirect('/admin/login');
  return <div className="admin-shell">{children}</div>;
}
