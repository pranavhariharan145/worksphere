import { inviteUserSchema } from '../validation/schemas';
import { SessionUser } from '../auth/session';

export class ServiceError extends Error {
  constructor(public statusCode: number, public message: string) {
    super(message);
  }
}

const existingEmails = new Set(['taken@worksphere.io']);

export async function createInvitation(actor: SessionUser, rawInput: unknown) {
  if (!['platform_admin', 'org_owner'].includes(actor.role)) {
    throw new ServiceError(403, 'You are not authorized to invite users.');
  }

  const parsed = inviteUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ServiceError(400, parsed.error.issues[0].message);
  }

  if (existingEmails.has(parsed.data.email.toLowerCase())) {
    throw new ServiceError(409, 'This user has already been invited.');
  }

  existingEmails.add(parsed.data.email.toLowerCase());
  return { id: crypto.randomUUID(), ...parsed.data, status: 'PENDING' };
}