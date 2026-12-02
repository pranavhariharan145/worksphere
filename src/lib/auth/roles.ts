// Creating Roles as mentioned
export type UserRole = | 'platform_admin' | 'org_owner'  | 'project_manager' | 'member' | 'auditor';

export interface NavItem {
  label: string;
  href: string;
  roles: UserRole[];
}

// Default Landing Pages
export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  platform_admin: '/admin',
  org_owner: '/org',
  project_manager: '/projects',
  member: '/projects',
  auditor: '/audit',
};

// landing based on Roles
export const NAV_ITEMS: NavItem[] = [
  { label: 'Platform Overview', href: '/admin', roles: ['platform_admin'] },
  { label: 'Organizations & Teams', href: '/org', roles: ['platform_admin', 'org_owner'] },
  { label: 'User Invitations', href: '/org/invitations', roles: ['platform_admin', 'org_owner'] },
  { label: 'Projects & Tasks', href: '/projects', roles: ['org_owner', 'project_manager', 'member'] },
  { label: 'Audit Logs & Timeline', href: '/audit', roles: ['platform_admin', 'auditor'] },
];

export function canAccessRoute(role: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(role);
}