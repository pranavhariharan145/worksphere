export default function UnauthorizedPage() {
  return (
    <div className="rounded border border-red-200 bg-red-50 p-6">
      <h1 className="text-xl font-bold text-red-700">403 — Access Denied</h1>
      <p className="mt-1 text-sm text-red-600">Your current role does not have permission to view this page.</p>
    </div>
  );
}