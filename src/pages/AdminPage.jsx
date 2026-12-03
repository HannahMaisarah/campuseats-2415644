
import { useState } from 'react'

import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToPendingVendors,
  approveVendor,
} from '../services/vendors.js'

import { Loading } from '../components/Status.jsx'

function AdminPage() {
  const {
    data: applications,
    loading,
    error,
  } = useSubscription(
    subscribeToPendingVendors,
    [],
    []
  )

  const [approvingId, setApprovingId] = useState(null)
  const [message, setMessage] = useState('')

  async function handleApprove(vendor) {
    setApprovingId(vendor.id)
    setMessage('')

    try {
      await approveVendor(vendor)
      setMessage(
        `${vendor.name} has been approved successfully.`
      )
    } catch (err) {
      setMessage(`Approval failed: ${err.message}`)
    } finally {
      setApprovingId(null)
    }
  }

  if (loading) return <Loading />

  if (error) {
    return <p className="field-error">{error}</p>
  }

  return (
    <section>
      <h2 className="section-title">
        Admin – Vendor Applications
      </h2>

      {message && (
        <p role="status">{message}</p>
      )}

      {applications.length === 0 ? (
        <p className="muted">
          No pending vendor applications.
        </p>
      ) : (
        <div className="grid">
          {applications.map((vendor) => (
            <article
              className="card"
              key={vendor.id}
            >
              <h3>{vendor.name}</h3>

              <p className="muted">
                Location: {vendor.location}
              </p>

              <p className="muted">
                Opening hours: {vendor.openHours}
              </p>

              <p>
                Status: <strong>Pending approval</strong>
              </p>

              <button
                type="button"
                className="btn"
                disabled={approvingId !== null}
                onClick={() => handleApprove(vendor)}
              >
                {approvingId === vendor.id
                  ? 'Approving...'
                  : 'Approve vendor'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AdminPage
