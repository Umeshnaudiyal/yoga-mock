import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { DashboardShell } from '../../components/dashboard-shell';
import { authOptions } from '../../lib/auth';
import {
  apiRequest,
  type BackendUser,
  type DashboardSummaryData,
} from '../../lib/backend-api';

export const metadata: Metadata = {
  title: 'Member Dashboard | VEDANTYOGKULAM Sanctuary',
  description:
    'Manage your live sessions, practice goals, and VEDANTYOGKULAM member profile.',
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect('/login');
  }

  let initialSummary: DashboardSummaryData | null = null;
  let initialMembers: BackendUser[] = [];
  let backendOfflineError: string | null = null;

  if (session.accessToken) {
    try {
      const summaryRes = await apiRequest<DashboardSummaryData>('/users/dashboard-summary', {
        accessToken: session.accessToken,
      });
      initialSummary = summaryRes.data;

      if (session.user.role === 'admin') {
        const usersRes = await apiRequest<{ members: BackendUser[] }>('/users', {
          accessToken: session.accessToken,
        });
        initialMembers = usersRes.data.members;
      }
    } catch (error) {
      backendOfflineError =
        error instanceof Error
          ? error.message
          : 'Unable to load dashboard data from the Backend API.';
    }
  }

  return (
    <DashboardShell
      initialSummary={initialSummary}
      initialMembers={initialMembers}
      backendOfflineError={backendOfflineError}
      sessionError={
        session.error
          ? 'Session notice: please ensure Backend & MongoDB are active if your token refresh paused.'
          : null
      }
    />
  );
}

