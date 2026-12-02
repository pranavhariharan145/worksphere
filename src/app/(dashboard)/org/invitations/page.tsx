import { InviteMemberForm } from '@/components/forms/InviteMemberForm';
export default function InvitationsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">User Invitations</h1>
      <InviteMemberForm />
    </div>
  );
}