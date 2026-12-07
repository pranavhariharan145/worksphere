'use client';
import { useRouter } from 'next/navigation';
import { ROLE_HOME, UserRole } from '@/lib/roles';

const ROLES: UserRole[] = ['platform_admin', 'org_owner', 'project_manager', 'member', 'auditor'];

export default function LoginPage() {
  const router = useRouter();
  const login = async (role: UserRole) => {
    await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) });
    router.push(ROLE_HOME[role]);
    router.refresh();
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-sm space-y-3 rounded bg-white p-6 shadow">
        <h1 className="text-xl font-bold">WorkSphere Login</h1>
        {ROLES.map((r) => (
          <button key={r} onClick={() => login(r)} className="w-full rounded border p-2 text-left capitalize hover:bg-blue-50">
            {r.replace('_', ' ')}
          </button>
        ))}
      </div>
    </main>
  );
}
