import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { createInvitation, ServiceError } from '@/lib/services/worksphereService';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const invitation = await createInvitation(user, body);
    return NextResponse.json({ data: invitation }, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}