import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-5 text-center">
      <p className="font-mono text-sm text-accent-soft">ERROR 404</p>
      <h1 className="font-display text-5xl font-bold">Page not found</h1>
      <p className="max-w-md text-muted">The page you're looking for doesn't exist or was moved.</p>
      <Link to="/" className="mt-2 flex min-h-14 items-center rounded-control border-2 border-accent bg-surface-1 px-7 font-bold shadow-glow">
        Back to home
      </Link>
    </main>
  )
}