import { requireRole } from '@/lib/auth/session';
export default async function AuditLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['platform_admin', 'auditor']);
  return <>{children}</>;
}