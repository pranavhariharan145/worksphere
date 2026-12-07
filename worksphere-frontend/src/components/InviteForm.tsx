'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inviteSchema, InviteInput } from '@/lib/service';

export function InviteForm() {
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<InviteInput>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'member' },
  });

  const onSubmit = async (data: InviteInput) => {
    setErr(null); setOk(null);
    try {
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) return setErr(json.error || 'Request failed');
      setOk(`Invited ${data.email}`);
      reset();
    } catch {
      setErr('Network error. Try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-3 rounded border bg-white p-5" noValidate>
      <h2 className="font-semibold">Invite User</h2>
      {err && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{err}</p>}
      {ok && <p role="status" className="rounded bg-green-50 p-2 text-sm text-green-700">{ok}</p>}
      <div>
        <label htmlFor="email" className="block text-sm font-medium">Email</label>
        <input id="email" type="email" aria-invalid={!!errors.email} aria-describedby="email-err" className="w-full rounded border p-2" {...register('email')} />
        {errors.email && <p id="email-err" role="alert" className="text-xs text-red-600">{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="role" className="block text-sm font-medium">Role</label>
        <select id="role" className="w-full rounded border p-2" {...register('role')}>
          <option value="member">Member</option>
          <option value="project_manager">Project Manager</option>
          <option value="org_owner">Organization Owner</option>
          <option value="auditor">Auditor</option>
        </select>
      </div>
      <div>
        <label htmlFor="teamName" className="block text-sm font-medium">Team</label>
        <input id="teamName" type="text" aria-invalid={!!errors.teamName} aria-describedby="team-err" className="w-full rounded border p-2" {...register('teamName')} />
        {errors.teamName && <p id="team-err" role="alert" className="text-xs text-red-600">{errors.teamName.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="w-full rounded bg-blue-600 py-2 text-white">
        {isSubmitting ? 'Sending...' : 'Send Invite'}
      </button>
    </form>
  );
}
