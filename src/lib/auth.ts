import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export type UserRole = 'platform_admin' | 'org_owner' | 'project_manager' | 'member' | 'auditor';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export const ROLE_HOME: Record<UserRole, string> = {
  platform_admin: '/admin',
  org_owner: '/org',
  project_manager: '/projects',
  member: '/projects',
  auditor: '/audit',
};

export const NAV_ITEMS = [
  { label: 'Platform Admin', href: '/admin', roles: ['platform_admin'] as UserRole[] },
  { label: 'Organizations & Teams', href: '/org', roles: ['platform_admin', 'org_owner'] as UserRole[] },
  { label: 'Projects & Tasks', href: '/projects', roles: ['org_owner', 'project_manager', 'member'] as UserRole[] },
  { label: 'Audit Logs', href: '/audit', roles: ['platform_admin', 'auditor'] as UserRole[] },
];

export function canAccess(role: UserRole, allowed: UserRole[]) {
  return allowed.includes(role);
}

export async function getUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const raw = store.get('ws_session')?.value;
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export async function requireRole(allowed: UserRole[]): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect('/login');
  if (!canAccess(user.role, allowed)) redirect('/unauthorized');
  return user;
}
