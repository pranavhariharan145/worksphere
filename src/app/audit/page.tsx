import { requireRole } from '@/lib/auth';
import { Sidebar } from '@/components/Sidebar';
export default async function AuditPage() {
  const user = await requireRole(['platform_admin', 'auditor']);
  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <Sidebar role={user.role} name={user.name} />
      <main id="main" className="flex-1 p-6"><h1 className="text-2xl font-bold">Audit Logs & Activity Timeline</h1></main>
    </div>
  );
}
