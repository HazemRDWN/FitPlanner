import { Link, NavLink } from 'react-router-dom'
import { links } from './NavLinks'

const base = 'flex min-h-14 items-center gap-4 rounded-control border-2 px-4 text-lg'
const active = 'border-accent bg-surface-2 font-semibold text-fg shadow-glow'
const normal = 'border-transparent text-muted hover:text-fg'

export default function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col bg-surface-1 px-4 py-7 lg:flex">
      <Link to={'/'} className="mb-10 flex items-center gap-3 px-2">
        <img src="/assets/logo-mark.svg" alt="" className="size-10 rounded-chip shadow-glow light:hidden" />
        <img src="/assets/logo-mark-light.svg" alt="" className="hidden size-10 light:block" />
        <span className="font-display text-[22px] font-bold">FITPLANNER</span>
      </Link>
      <nav aria-label="Primary">
        <ul className="flex flex-col gap-2">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} className={({ isActive }) => `${base} ${isActive ? active : normal}`}>
                {({ isActive }) => (
                  <>
                    <img src={`/assets/${link.icon}-${isActive ? 'accent-soft' : 'muted'}.svg`} alt="" className="size-6" />
                    {link.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}