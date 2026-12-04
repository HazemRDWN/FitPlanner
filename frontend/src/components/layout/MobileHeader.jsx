import { Link } from 'react-router-dom'

export default function MobileHeader({ onMenuClick }) {
  return (
    <header className="lg:hidden">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-6">
        <Link to="/" className="flex items-center gap-3">
          <img src="/assets/logo-mark.svg" alt="" className="size-9 rounded-chip shadow-glow light:hidden" />
          <img src="/assets/logo-mark-light.svg" alt="" className="hidden size-9 light:block" />
          <span className="font-display text-[22px] font-bold">FITPLANNER</span>
        </Link>

        <button type='button' aria-label="Open menu" onClick={onMenuClick} className="flex size-12 flex-col items-end justify-center gap-2">
          <span className="h-1 w-8 rounded-full bg-accent shadow-glow"></span>
          <span className="h-1 w-8 rounded-full bg-accent shadow-glow"></span>
          <span className="h-1 w-8 rounded-full bg-accent shadow-glow"></span>
        </button>
      </div>
    </header>
  )
}
