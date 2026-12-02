import { requireRole } from '@/lib/auth/session';
import { AppSidebar } from '@/components/layout/AppSidebar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(['platform_admin', 'org_owner', 'project_manager', 'member', 'auditor']);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">
        Skip to main content
      </a>
      <AppSidebar role={user.role} userName={user.name} />
      <main id="main-content" className="flex-1 p-6 pt-16 md:pt-6">
        {children}
      </main>
    </div>
  );
}
