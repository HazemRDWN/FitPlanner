import { NavLink } from 'react-router-dom'
import { links } from './NavLinks'
import { useAuth } from '../../context/AuthContext'
import { useAppData } from '../../context/AppDataContext'
import { getStreak } from '../../utils/stats'

export default function MobileDrawer({open, onClose}) {  
  const { user } = useAuth()
  const { history } = useAppData()
  const name = user? user.name : 'Guest'
  const streak = getStreak(history)
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  
  if(!open) return null

  const base = 'flex min-h-14 items-center gap-4 rounded-control border-2'
  const active = 'border-accent bg-surface-2 px-4 text-lg font-semibold text-fg shadow-glow'
  const normal = 'border-transparent px-4 text-lg text-muted hover:text-fg'

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-bg/60" />
      <div role="dialog" aria-label="Menu" aria-modal="true" className="absolute inset-y-0 right-0 flex w-[80%] flex-col justify-between gap-2 bg-surface-1 px-5 py-6">
        <div>
          <div className="mb-6 flex items-center justify-between">
            <p className="font-mono text-muted">MENU</p>
            <button type='button' aria-label="Close menu" onClick={onClose} className="flex size-12 items-center justify-center rounded-control bg-surface-2">
              <img src="/assets/menu/close-accent-soft.svg" alt="" className="size-6" />
            </button>
          </div>

          <div className="flex flex-row justify-start items-center rounded-card bg-surface-2 p-5 gap-3">
            <div className="flex justify-center items-center bg-surface-1 border-2 border-accent rounded-control shadow-glow w-12 h-12">
              <p className="font-display font-bold">{initials}</p>
            </div>
            <div>
              <p className="font-body text-lg leading-[1.04]">{name}</p>
              <p className="font-body text-sm text-muted">{streak}-day streak</p>
            </div>
          </div>
          <nav aria-label='mobile' className='mt-3'>
            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.to}>
                  <NavLink to={link.to} onClick={onClose} className={({ isActive }) => `${base} ${isActive ? active : normal}`}>
                    {({isActive}) => (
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
        </div>
        <div>
          <div className="flex flex-col items-start justify-between">
            <p className="font-body text-xs text-muted">© 2026 FitPlanner · SW 302 course project</p>
            <p className="font-body text-xs text-muted">Exercise data: Wger / ExerciseDB</p>
          </div>
        </div>
      </div>
    </div>
  )
}
