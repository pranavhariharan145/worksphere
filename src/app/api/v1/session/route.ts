import { NextResponse } from 'next/server';
import { UserRole } from '@/lib/auth/roles';

// Allows to switch Roles for demonstration
export async function POST(req: Request) {
  const { role } = (await req.json()) as { role: UserRole };
  const user = {
    id: 'usr-1',
    name: `Demo ${role.replace('_', ' ')}`,
    email: `${role}@worksphere.io`,
    role,
  };

  const res = NextResponse.json({ user });
  res.cookies.set('ws_session', JSON.stringify(user), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
  return res;
}