
import { Link } from 'react-router'

import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToMyVendor,
  setVendorOpen,
} from '../services/vendors.js'

import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'
import { Loading } from '../components/Status.jsx'

function DashboardPage() {
  const { user } = useAuth()

  const {
    data: vendor,
    loading,
    error,
  } = useSubscription(
    subscribeToMyVendor,
    [user?.uid]
  )

  if (loading) return <Loading />

  if (error) {
    return <p className="field-error">{error}</p>
  }

  if (!vendor) {
    return (
      <p className="muted">
        You do not own a shop yet.{' '}
        <Link to="/become-vendor">Apply</Link>.
      </p>
    )
  }

  return (
    <section>
      <h2 className="section-title">
        {vendor.name} dashboard
      </h2>

      <div className="card">
        <h3>Shop status</h3>

        <label>
          <input
            type="checkbox"
            checked={vendor.isOpen === true}
            onChange={(e) =>
              setVendorOpen(vendor.id, e.target.checked)
            }
          />
          Open now
        </label>

        <p className="muted">
          Current status: {vendor.isOpen ? 'Open' : 'Closed'}
        </p>
      </div>

      <VendorOrders ownerUid={user.uid} />

      <MenuManager vendorId={vendor.id} />
    </section>
  )
}

export default DashboardPage
