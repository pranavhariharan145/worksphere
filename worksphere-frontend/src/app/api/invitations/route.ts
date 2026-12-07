import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { createInvitation, ServiceError } from '@/lib/service';

export async function POST(req: Request) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const data = await createInvitation(user, await req.json());
    return NextResponse.json({ data }, { status: 201 });
  } catch (e) {
    if (e instanceof ServiceError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}
