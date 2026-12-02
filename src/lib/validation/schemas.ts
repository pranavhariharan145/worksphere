import { z } from 'zod';
// Zod for user email, role, teamName data-validation

export const inviteUserSchema = z.object({
  email: z.email('Enter a valid work email address'),
  role: z.enum(['org_owner', 'project_manager', 'member', 'auditor']),
  teamName: z.string().min(2, 'Team name must be at least 2 characters').max(50),
});
export type InviteUserInput = z.infer<typeof inviteUserSchema>;

