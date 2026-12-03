
import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'

import { AuthProvider } from './context/AuthProvider.jsx'
import { CartProvider } from './context/CartProvider.jsx'

import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RoleRoute from './components/RoleRoute.jsx'
import { Loading } from './components/Status.jsx'

import HomePage from './pages/HomePage.jsx'
import VendorPage from './pages/VendorPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import CartPage from './pages/CartPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

import BecomeVendorPage from './pages/BecomeVendorPage.jsx'

// Load these pages only when they are needed
const SeedPage = lazy(() => import('./pages/SeedPage.jsx'))
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              {/* Public pages */}
              <Route index element={<HomePage />} />

              <Route
                path="vendor/:id"
                element={<VendorPage />}
              />

              <Route
                path="login"
                element={<LoginPage />}
              />

              <Route
                path="register"
                element={<RegisterPage />}
              />

              {/* Development seed page */}
              {import.meta.env.DEV && (
                <Route
                  path="seed"
                  element={
                    <RoleRoute roles={['admin']}>
                      <SeedPage />
                    </RoleRoute>
                  }
                />
              )}

              {/* Authenticated pages */}
              <Route element={<ProtectedRoute />}>
                <Route
                  path="cart"
                  element={<CartPage />}
                />

                <Route
                  path="orders"
                  element={<OrdersPage />}
                />
              </Route>

              {/* Student pages */}
              <Route element={<RoleRoute roles={['student']} />}>
                <Route
                  path="become-vendor"
                  element={<BecomeVendorPage />}
                />
              </Route>

              {/* Admin pages */}
              <Route element={<RoleRoute roles={['admin']} />}>
                <Route
                  path="admin"
                  element={<AdminPage />}
                />
              </Route>

              {/* Vendor dashboard */}
              <Route element={<RoleRoute roles={['vendor']} />}>
                <Route
                  path="dashboard"
                  element={<DashboardPage />}
                />
              </Route>

              {/* Fallback */}
              <Route
                path="*"
                element={<NotFoundPage />}
              />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
