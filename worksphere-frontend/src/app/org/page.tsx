import { requireRole } from '@/lib/auth';
import { Sidebar } from '@/components/Sidebar';
import { InviteForm } from '@/components/InviteForm';
export default async function OrgPage() {
  const user = await requireRole(['platform_admin', 'org_owner']);
  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <Sidebar role={user.role} name={user.name} />
      <main id="main" className="flex-1 space-y-6 p-6">
        <h1 className="text-2xl font-bold">Organization & Teams</h1>
        <InviteForm />
      </main>
    </div>
  );
}
