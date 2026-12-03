
import { NavLink, useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'

function Header() {
  const { count, clearCart } = useCart()
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      clearCart()
      navigate('/')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <header className="header">
      <h1 className="logo">CampusEats</h1>

      <nav className="nav">
        <NavLink to="/" end>
          Vendors
        </NavLink>

        {user && (
          <>
            {role === 'student' && (
              <NavLink to="/become-vendor">
                Sell food
              </NavLink>
            )}

            {role === 'vendor' && (
              <NavLink to="/dashboard">
                Dashboard
              </NavLink>
            )}

            {role === 'admin' && (
              <NavLink to="/admin">
                Admin
              </NavLink>
            )}

            <NavLink to="/orders">
              Orders
            </NavLink>

            <NavLink to="/cart">
              Cart <span className="badge">{count}</span>
            </NavLink>

            <span className="user-name">
              Hi, {user.displayName || user.email} ({role || 'loading'})
            </span>

            <button
              type="button"
              className="link"
              onClick={handleLogout}
            >
              Log out
            </button>
          </>
        )}

        {!user && (
          <NavLink to="/login">
            Log in
          </NavLink>
        )}
      </nav>
    </header>
  )
}

export default Header
