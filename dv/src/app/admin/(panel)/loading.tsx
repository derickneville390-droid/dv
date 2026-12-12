// app/admin/(panel)/loading.tsx (NEW)
export default function AdminLoading() {
  return (
    <div className="space-y-4" role="status">
      <span className="sr-only">Loading</span>
      <div className="h-8 w-48 animate-pulse rounded-lg bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}