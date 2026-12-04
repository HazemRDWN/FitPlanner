import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileDrawer from './MobileDrawer'
import MobileHeader from './MobileHeader'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <>
      <div className="flex flex-col min-h-screen lg:flex-row">
        <Sidebar />
        <MobileHeader onMenuClick={() => setMenuOpen(true)} />
        <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
          
        <main className="min-w-0 flex-1 px-5 pb-10 lg:px-10 lg:py-8">
          <Outlet />
        </main>
      </div>
    </>
  )
}
