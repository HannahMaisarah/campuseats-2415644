
import { useState } from 'react'

import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToPendingVendors,
  subscribeToVendors,
  approveVendor,
} from '../services/vendors.js'

import { Loading } from '../components/Status.jsx'
import AdminVendorManager from '../components/AdminVendorManager.jsx'

function AdminPage() {
  const {
    data: applications = [],
    loading: applicationsLoading,
    error: applicationsError,
  } = useSubscription(
    subscribeToPendingVendors,
    [],
    []
  )

  const {
    data: vendors = [],
    loading: vendorsLoading,
    error: vendorsError,
  } = useSubscription(
    subscribeToVendors,
    [],
    []
  )

  const [selectedVendorId, setSelectedVendorId] = useState('')
  const [approvingId, setApprovingId] = useState(null)
  const [message, setMessage] = useState('')
  const [approvalError, setApprovalError] = useState('')

  const selectedVendor =
    vendors.find((vendor) => vendor.id === selectedVendorId) || null

  async function handleApprove(vendor) {
    setApprovingId(vendor.id)
    setMessage('')
    setApprovalError('')

    try {
      await approveVendor(vendor)

      setMessage(
        `${vendor.name} has been approved successfully.`
      )
    } catch (err) {
      setApprovalError(
        `Approval failed: ${err.message}`
      )
    } finally {
      setApprovingId(null)
    }
  }

  if (applicationsLoading || vendorsLoading) {
    return <Loading />
  }

  return (
    <section className="admin-page">

      {/* SHOP APPLICATIONS */}
      <h2 className="section-title">
        Shop applications
      </h2>

      {applicationsError && (
        <p className="field-error" role="alert">
          {applicationsError}
        </p>
      )}

      {approvalError && (
        <p className="field-error" role="alert">
          {approvalError}
        </p>
      )}

      {message && (
        <p className="admin-success" role="status">
          {message}
        </p>
      )}

      {applications.length === 0 ? (
        <p className="muted">
          No applications waiting.
        </p>
      ) : (
        <div className="grid">
          {applications.map((vendor) => (
            <article className="card" key={vendor.id}>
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

      {/* VENDOR MONITORING */}
      <h2 className="section-title admin-section-heading">
        Vendor Monitoring & Menu Management
      </h2>

      <p className="muted">
        Select a vendor to manage its details and menu items.
      </p>

      {vendorsError && (
        <p className="field-error" role="alert">
          {vendorsError}
        </p>
      )}

      <div className="card admin-vendor-selector">
        <label htmlFor="adminVendorSelect">
          Select a vendor
        </label>

        <select
          id="adminVendorSelect"
          value={selectedVendorId}
          onChange={(e) => setSelectedVendorId(e.target.value)}
        >
          <option value="">-- Select vendor --</option>

          {vendors.map((vendor) => (
            <option key={vendor.id} value={vendor.id}>
              {vendor.name}
            </option>
          ))}
        </select>

        {vendors.length === 0 && (
          <p className="muted">
            No approved vendors available.
          </p>
        )}
      </div>

      {/* SELECTED VENDOR */}
      {selectedVendor && (
        <AdminVendorManager
          key={selectedVendor.id}
          vendor={selectedVendor}
          onDeleted={(deletedId) => {
            setSelectedVendorId((current) =>
              current === deletedId ? '' : current
            )
          }}
        />
      )}

    </section>
  )
}

export default AdminPage