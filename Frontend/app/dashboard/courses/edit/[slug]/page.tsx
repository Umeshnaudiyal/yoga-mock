import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../../../components/admin/admin-studio-shell';
import { CourseEditorForm } from '../../../../../components/admin/course-editor-form';
import { authOptions } from '../../../../../lib/auth';

export const metadata: Metadata = {
  title: 'Edit Online Course | VedantYogkulam Sanctuary Admin',
  description: 'Update online course curriculum, pack pricing, discounts, and SEO settings.',
};

export default async function EditDashboardCoursePage({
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
      title="Edit Online Course"
      subtitle="Refine curriculum, pricing & discounts, Media Gallery thumbnail, and SEO metadata"
    >
      <CourseEditorForm courseSlug={slug} isEdit={true} />
    </AdminStudioShell>
  );
}

