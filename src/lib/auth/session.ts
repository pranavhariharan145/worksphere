import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { UserRole, canAccessRoute } from './roles';

// User details for the session
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orgId: string;
}

// read session cookie from here, return null for invalid session cookie
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get('ws_session')?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as SessionUser;
    if (!parsed.id || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Not loggedin user will be flagged Unauthorized and returned to Login
export async function requireRole(allowedRoles: UserRole[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!canAccessRoute(user.role, allowedRoles)) redirect('/unauthorized');
  return user;
}