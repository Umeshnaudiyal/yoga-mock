import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../components/admin/admin-studio-shell';
import { BlogsAdminView } from '../../../components/admin/blogs-admin-view';
import { authOptions } from '../../../lib/auth';

export const metadata: Metadata = {
  title: 'Yoga Blogs CMS | VEDANTYOGKULAM Sanctuary Admin',
  description: 'Manage all published, draft, pending, and trashed yoga journal articles.',
};

export default async function DashboardBlogsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');
  if (session.user.role !== 'admin' && session.user.role !== 'instructor') {
    redirect('/dashboard');
  }

  return (
    <AdminStudioShell
      title="Yoga Journal Management"
      subtitle="Draft, schedule, publish, and curate Rishikesh yoga practices"
    >
      <BlogsAdminView />
    </AdminStudioShell>
  );
}

