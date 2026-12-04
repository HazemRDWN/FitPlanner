import { Link } from "react-router-dom"
import { useState } from "react"

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <header className="border-b border-surface-1">
      <nav aria-label="Primary" className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-6 lg:px-6">
        <Link to={"/"} className="flex items-center gap-3">
          <img src="/assets/logo-mark.svg" alt="" className="size-9 rounded-chip shadow-glow light:hidden" />
          <img src="/assets/logo-mark-light.svg" alt="" className="hidden size-9 light:block" />
          <span className="font-display text-[22px] font-bold">FITPLANNER</span>
        </Link>

        <ul className="hidden gap-8 text-muted lg:flex">
          <li><a href="#features" className="hover:text-fg">Features</a></li>
          <li><a href="#how" className="hover:text-fg">How it works</a></li>
          <li><Link to={"/exercises"} className="hover:text-fg">Exercises</Link></li>
        </ul>

        <div className="hidden gap-3 lg:flex">
          <Link to={"/login"} className="flex min-h-12 items-center rounded-control border border-line px-5 font-semibold">Log in</Link>
          <Link to={"/register"} className="flex min-h-12 items-center rounded-control border-2 border-accent bg-surface-1 px-5 font-bold shadow-glow">Get started</Link>
        </div>

        <button type="button" onClick={() => setIsOpen(true)} aria-label="Open menu" className="flex size-12 flex-col items-end justify-center gap-2 lg:hidden">
          <span className="h-1 w-8 rounded-full bg-accent shadow-glow"></span>
          <span className="h-1 w-8 rounded-full bg-accent shadow-glow"></span>
          <span className="h-1 w-8 rounded-full bg-accent shadow-glow"></span>
        </button>
        {isOpen && (
          <div role="dialog" aria-modal="true" aria-label="Menu" className="flex fixed inset-0 z-50 flex-col justify-between gap-2 bg-bg px-5 py-6 lg:hidden">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src="/assets/logo-mark.svg" alt="" className="size-9 rounded-chip shadow-glow light:hidden" />
                  <img src="/assets/logo-mark-light.svg" alt="" className="hidden size-9 light:block" />
                  <span className="font-display text-[22px] font-bold">FITPLANNER</span>
                </div>
                <button type="button" onClick={() => setIsOpen(false)} aria-label="Close menu" className="flex size-12 items-center justify-center rounded-control bg-surface-2">
                  <img src="/assets/menu/close-accent-soft.svg" alt="" className="size-6" />
                </button>
              </div>
    
              <div className="flex flex-col gap-4">
                <Link to={"/register"} onClick={() => setIsOpen(false)} className="flex min-h-16 items-center justify-center rounded-control bg-surface-1 px-7 text-xl font-semibold border-accent border-2 shadow-glow">Create free account</Link>
                <Link to={"/login"} onClick={() => setIsOpen(false)} className="flex min-h-16 items-center justify-center rounded-control bg-surface-1 px-7 text-xl font-semibold border-accent border-2 shadow-glow">Sign In</Link>
                <Link to={"/exercises"} onClick={() => setIsOpen(false)} className="flex min-h-14 items-center justify-center rounded-control bg-surface-2 px-7 text-lg font-semibold">Browse exercises</Link>
                <a href="#features" onClick={() => setIsOpen(false)} className="flex min-h-14 items-center justify-center rounded-control bg-surface-2 px-7 text-lg font-semibold">Features</a>
                <a href="#how" onClick={() => setIsOpen(false)} className="flex min-h-14 items-center justify-center rounded-control bg-surface-2 px-7 text-lg font-semibold">How it works</a>
              </div>
            </div>
            <div>
              <div className="flex flex-col items-start justify-between">
                <p className="font-body text-xs text-muted">© 2026 FitPlanner · SW 302 course project</p>
                <p className="font-body text-xs text-muted">Exercise data: Wger / ExerciseDB</p>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
