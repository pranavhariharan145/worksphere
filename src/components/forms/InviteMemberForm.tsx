'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inviteUserSchema, InviteUserInput } from '@/lib/validation/schemas';
import { FormField } from './FormField';

export function InviteMemberForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: { role: 'member' },
  });

  const onSubmit = async (data: InviteUserInput) => {
    setServerError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/v1/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setServerError(json.error || 'Failed to send invitation.');
        return;
      }
      setSuccessMsg(`Invitation sent to ${data.email}`);
      reset();
    } catch {
      setServerError('Network error. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4 rounded-lg border bg-white p-6 shadow-sm" noValidate>
      <h2 className="text-lg font-semibold">Invite Team Member</h2>

      {serverError && (
        <div role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </div>
      )}
      {successMsg && (
        <div role="status" className="rounded bg-green-50 p-3 text-sm text-green-700">
          {successMsg}
        </div>
      )}

      <FormField id="email" label="Work Email" error={errors.email?.message}>
        <input
          id="email"
          type="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className="w-full rounded border p-2"
          {...register('email')}
        />
      </FormField>

      <FormField id="role" label="Role" error={errors.role?.message}>
        <select id="role" className="w-full rounded border p-2" {...register('role')}>
          <option value="member">Team Member</option>
          <option value="project_manager">Project Manager</option>
          <option value="org_owner">Organization Owner</option>
          <option value="auditor">Auditor</option>
        </select>
      </FormField>

      <FormField id="teamName" label="Team Name" error={errors.teamName?.message}>
        <input
          id="teamName"
          type="text"
          aria-invalid={!!errors.teamName}
          aria-describedby={errors.teamName ? 'teamName-error' : undefined}
          className="w-full rounded border p-2"
          {...register('teamName')}
        />
      </FormField>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Sending...' : 'Send Invitation'}
      </button>
    </form>
  );
}