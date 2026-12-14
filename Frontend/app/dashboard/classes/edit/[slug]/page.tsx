import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../../../components/admin/admin-studio-shell';
import { ClassEditorForm } from '../../../../../components/admin/class-editor-form';
import { authOptions } from '../../../../../lib/auth';

export const metadata: Metadata = {
  title: 'Edit Studio Class | VedantYogkulam Sanctuary Admin',
  description: 'Update studio class content, cover media, FAQs, schedule, and SEO settings.',
};

export default async function EditDashboardClassPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');
  if (session.user.role !== 'admin' && session.user.role !== 'instructor') {
    redirect('/dashboard');
  }

  const { slug } = await params;

  return (
    <AdminStudioShell
      title="Edit Studio Class"
      subtitle="Refine class description, Media Gallery cover, FAQs, and SEO settings"
    >
      <ClassEditorForm slugOrId={slug} isEdit={true} />
    </AdminStudioShell>
  );
}

