import { z } from 'zod';
import { SessionUser } from './roles';

export const inviteSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  role: z.enum(['org_owner', 'project_manager', 'member', 'auditor']),
  teamName: z.string().min(2, 'Team name must be at least 2 characters'),
});

export type InviteInput = z.infer<typeof inviteSchema>;

export class ServiceError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const invited = new Set(['taken@worksphere.io']);

export async function createInvitation(actor: SessionUser, raw: unknown) {
  if (!['platform_admin', 'org_owner'].includes(actor.role)) {
    throw new ServiceError(403, 'Not authorized to invite users.');
  }
  const parsed = inviteSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ServiceError(400, parsed.error.issues[0].message);
  }
  if (invited.has(parsed.data.email.toLowerCase())) {
    throw new ServiceError(409, 'User already invited.');
  }
  invited.add(parsed.data.email.toLowerCase());
  return { id: crypto.randomUUID(), ...parsed.data, status: 'PENDING' };
}
