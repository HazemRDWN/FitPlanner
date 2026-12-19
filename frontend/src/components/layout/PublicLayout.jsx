import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import  Navbar from './Navbar'
import Footer from './Footer'
import PageLoader from "../ui/PageLoader";

export default function PublicLayout() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
      <Footer />
    </>
  )
}
