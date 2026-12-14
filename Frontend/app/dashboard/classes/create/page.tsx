import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../../components/admin/admin-studio-shell';
import { ClassEditorForm } from '../../../../components/admin/class-editor-form';
import { authOptions } from '../../../../lib/auth';

export const metadata: Metadata = {
  title: 'Create Studio Class | VEDANTYOGKULAM Sanctuary Admin',
  description: 'Publish a new Yoga, Pilates, or Private & Duet class with rich editorial details, FAQs, and SEO.',
};

export default async function CreateDashboardClassPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');
  if (session.user.role !== 'admin' && session.user.role !== 'instructor') {
    redirect('/dashboard');
  }

  return (
    <AdminStudioShell
      title="Create Studio Class"
      subtitle="Full editorial description, schedule metadata, FAQ schema, and SEO workspace"
    >
      <ClassEditorForm isEdit={false} />
    </AdminStudioShell>
  );
}

