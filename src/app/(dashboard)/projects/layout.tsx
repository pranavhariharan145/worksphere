import { requireRole } from '@/lib/auth/session';
export default async function ProjectsLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['org_owner', 'project_manager', 'member']);
  return <>{children}</>;
}