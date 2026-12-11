import type { Metadata } from 'next';
import { AdminStudioShell } from '../../../components/admin/admin-studio-shell';
import { BannersAdminView } from '../../../components/admin/banners-admin-view';

export const metadata: Metadata = {
  title: 'Promo Banners & GIFs · Studio CMS',
  description: 'Manage dynamic homepage promotional banners, animated GIFs, and course price-drop offers.',
};

export default function DashboardBannersPage() {
  return (
    <AdminStudioShell
      title="Promo Banners & GIF Offers"
      subtitle="Upload animated GIFs or banners, attach course price-drop callouts, and toggle homepage promotions live."
    >
      <BannersAdminView />
    </AdminStudioShell>
  );
}

