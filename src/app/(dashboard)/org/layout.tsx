import { requireRole } from '@/lib/auth/session';
export default async function OrgLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['platform_admin', 'org_owner']);
  return <>{children}</>;
}