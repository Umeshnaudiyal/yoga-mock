import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../../components/admin/admin-studio-shell';
import { CourseEditorForm } from '../../../../components/admin/course-editor-form';
import { authOptions } from '../../../../lib/auth';

export const metadata: Metadata = {
  title: 'Create Online Course | VEDANTYOGKULAM Sanctuary Admin',
  description: 'Publish a new live online yoga course pack or workshop with pricing & curriculum.',
};

export default async function CreateDashboardCoursePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');
  if (session.user.role !== 'admin' && session.user.role !== 'instructor') {
    redirect('/dashboard');
  }

  return (
    <AdminStudioShell
      title="Create Online Course"
      subtitle="Publish a monthly pack, 3-month immersion, or 3/5/7-day online workshop"
    >
      <CourseEditorForm isEdit={false} />
    </AdminStudioShell>
  );
}

