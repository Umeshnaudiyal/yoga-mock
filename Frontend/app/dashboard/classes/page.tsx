import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { ClassesAdminView } from '../../../components/admin/classes-admin-view';
import { authOptions } from '../../../lib/auth';

export const metadata: Metadata = {
  title: 'Studio Classes | VEDANTYOGKULAM Sanctuary Admin',
  description: 'Manage live Yoga, Pilates, and Private & Duet classes.',
};

export default async function DashboardClassesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');
  if (session.user.role !== 'admin' && session.user.role !== 'instructor') {
    redirect('/dashboard');
  }

  return <ClassesAdminView />;
}

