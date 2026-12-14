import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../../../components/admin/admin-studio-shell';
import { BlogEditorForm } from '../../../../../components/admin/blog-editor-form';
import { authOptions } from '../../../../../lib/auth';

export const metadata: Metadata = {
  title: 'Edit Yoga Blog | VedantYogkulam Sanctuary Admin',
  description: 'Update yoga article content, Media Gallery image reference, FAQs, and SEO settings.',
};

export default async function EditDashboardBlogPage({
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
      title="Edit Yoga Article"
      subtitle="Refine content, featured media reference, FAQs, and SEO settings"
    >
      <BlogEditorForm slugOrId={slug} isEdit={true} />
    </AdminStudioShell>
  );
}

