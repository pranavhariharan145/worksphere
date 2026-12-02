import { NextResponse } from 'next/server';
import { UserRole } from '@/lib/roles';

export async function POST(req: Request) {
  const { role } = (await req.json()) as { role: UserRole };
  const user = { id: 'u1', name: role.replace('_', ' '), email: `${role}@worksphere.io`, role };
  const res = NextResponse.json({ user });
  res.cookies.set('ws_session', JSON.stringify(user), { httpOnly: true, path: '/' });
  return res;
}
