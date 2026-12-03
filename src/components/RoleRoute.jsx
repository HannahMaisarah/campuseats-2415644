
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { Loading } from './Status.jsx'

// UI protection based on the user's role
function RoleRoute({ roles }) {
  const { user, role, loading } = useAuth()

  if (loading) return <Loading />

  // Redirect users who are not logged in
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Check whether the user's role is allowed
  if (!roles.includes(role)) {
    return (
      <p>
        This page is for {roles.join(' or ')} accounts.
      </p>
    )
  }

  return <Outlet />
}

export default RoleRoute
