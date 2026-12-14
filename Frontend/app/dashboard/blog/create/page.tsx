import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { AdminStudioShell } from '../../../../components/admin/admin-studio-shell';
import { BlogEditorForm } from '../../../../components/admin/blog-editor-form';
import { authOptions } from '../../../../lib/auth';

export const metadata: Metadata = {
  title: 'Create Yoga Blog | VEDANTYOGKULAM Sanctuary Admin',
  description: 'Compose a new SEO-optimized yoga practice article with gallery photography and FAQs.',
};

export default async function CreateDashboardBlogPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');
  if (session.user.role !== 'admin' && session.user.role !== 'instructor') {
    redirect('/dashboard');
  }

  return (
    <AdminStudioShell
      title="Create Yoga Article"
      subtitle="Full editorial, Sanskrit practice metadata, FAQ schema, and SEO workspace"
    >
      <BlogEditorForm isEdit={false} />
    </AdminStudioShell>
  );
}

