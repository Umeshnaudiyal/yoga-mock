import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../components/admin/admin-studio-shell';
import { MediaGalleryView } from '../../../components/admin/media-gallery-view';
import { authOptions } from '../../../lib/auth';

export const metadata: Metadata = {
  title: 'Media Gallery Library | VEDANTYOGKULAM Sanctuary Admin',
  description: 'Upload and organize yoga practice images stored by reference across articles.',
};

export default async function DashboardMediaPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');
  if (session.user.role !== 'admin' && session.user.role !== 'instructor') {
    redirect('/dashboard');
  }

  return (
    <AdminStudioShell
      title="Studio Media Gallery"
      subtitle="Central image library referenced by Yoga Journal articles"
    >
      <MediaGalleryView />
    </AdminStudioShell>
  );
}

