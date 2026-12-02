'use client';

import { useRouter } from 'next/navigation';
import { ROLE_HOME, UserRole } from '@/lib/auth/roles';

const ROLES: UserRole[] = ['platform_admin', 'org_owner', 'project_manager', 'member', 'auditor'];

export default function LoginPage() {
  const router = useRouter();

  const selectRole = async (role: UserRole) => {
    await fetch('/api/v1/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    router.push(ROLE_HOME[role]);
    router.refresh();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md space-y-4 rounded-lg bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">WorkSphere Sign In</h1>
        <p className="text-sm text-gray-600">Select a role to enter its protected layout:</p>
        <div className="space-y-2">
          {ROLES.map((role) => (
            <button
              key={role}
              onClick={() => selectRole(role)}
              className="w-full rounded border px-4 py-2 text-left font-medium capitalize hover:bg-blue-50"
            >
              {role.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}