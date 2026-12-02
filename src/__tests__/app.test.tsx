import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InviteForm } from '@/components/InviteForm';
import { createInvitation } from '@/lib/service';
import { canAccess } from '@/lib/roles';

describe('WorkSphere Assessment 01', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('1. Authorization boundary: blocks member from admin & invites', async () => {
    expect(canAccess('member', ['platform_admin'])).toBe(false);
    await expect(
      createInvitation({ id: '1', name: 'M', email: 'm@ws.io', role: 'member' }, { email: 'a@ws.io', role: 'member', teamName: 'Dev' })
    ).rejects.toThrow('Not authorized');
  });

  it('2. Invalid input: shows validation error without calling API', async () => {
    const spy = vi.spyOn(global, 'fetch');
    render(<InviteForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'bad-email' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Invite/i }));
    expect(await screen.findByText(/Enter a valid email/i)).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it('3. Success path: submits valid invite', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: true, json: async () => ({ data: {} }) } as Response);
    render(<InviteForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'dev@ws.io' } });
    fireEvent.change(screen.getByLabelText(/Team/i), { target: { value: 'Core' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Invite/i }));
    await waitFor(() => expect(screen.getByText(/Invited dev@ws.io/i)).toBeInTheDocument());
  });

  it('4. Failure path: handles 500 error safely', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Server error. Please try again.' }) } as Response);
    render(<InviteForm />);
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'dev@ws.io' } });
    fireEvent.change(screen.getByLabelText(/Team/i), { target: { value: 'Core' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Invite/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Server error. Please try again.'));
  });
});
