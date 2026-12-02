import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { UserRole, SessionUser, canAccess } from './roles';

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
