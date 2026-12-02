import { inviteUserSchema, InviteUserInput } from '../validation/schemas';
import { SessionUser } from '../auth/session';

export class ServiceError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string
  ) {
    super(message);
  }
}

const invitedEmails = new Set<string>(['existing@worksphere.io']);

export async function createInvitationService(actor: SessionUser, rawInput: unknown) {
  // 1. Server-side authorization check
  if (!['platform_admin', 'org_owner'].includes(actor.role)) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have permission to invite users.');
  }

  // 2. Server-side input validation
  const parsed = inviteUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ServiceError(400, 'VALIDATION_ERROR', parsed.error.issues[0].message);
  }

  const data: InviteUserInput = parsed.data;

  // 3. Business rule enforcement (prevent duplicate invites)
  if (invitedEmails.has(data.email.toLowerCase())) {
    throw new ServiceError(409, 'DUPLICATE_INVITE', 'An active invitation already exists for this email.');
  }

  invitedEmails.add(data.email.toLowerCase());
  return {
    id: crypto.randomUUID(),
    ...data,
    status: 'PENDING',
    invitedBy: actor.email,
  };
}