
import { Outlet } from 'react-router'
import { Suspense } from 'react'

import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { Loading } from './Status.jsx'

// The shared frame. Suspense handles lazy-loaded pages.
function Layout() {
  return (
    <>
      <Header />

      <main className="container">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
    </>
  )
}

export default Layout
