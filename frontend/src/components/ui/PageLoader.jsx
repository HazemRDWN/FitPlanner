export default function PageLoader() {
  return (
    <div role="status" className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-4">
      <div className="size-10 animate-spin rounded-full border-4 border-surface-2 border-t-accent motion-reduce:animate-none" />
      <p className="font-mono text-sm text-muted">Loading…</p>
      <span className="sr-only">Loading page</span>
    </div>
  )
}
