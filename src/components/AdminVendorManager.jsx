
import { useEffect, useState } from 'react'

import {
  updateVendor,
  setVendorOpen,
  deleteVendor,
} from '../services/vendors.js'

import MenuManager from './MenuManager.jsx'

function AdminVendorManager({ vendor, onDeleted }) {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [values, setValues] = useState({
    name: vendor.name || '',
    location: vendor.location || '',
    openHours: vendor.openHours || '',
  })

  useEffect(() => {
    setValues({
      name: vendor.name || '',
      location: vendor.location || '',
      openHours: vendor.openHours || '',
    })
  }, [vendor])

  function handleChange(e) {
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    setMessage('')

    if (
      !values.name.trim() ||
      !values.location.trim() ||
      !values.openHours.trim()
    ) {
      setError('Please complete all shop details.')
      return
    }

    setSaving(true)

    try {
      await updateVendor(vendor.id, values)
      setEditing(false)
      setMessage('Shop details updated successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function handleCancel() {
    setValues({
      name: vendor.name || '',
      location: vendor.location || '',
      openHours: vendor.openHours || '',
    })

    setEditing(false)
    setError('')
    setMessage('')
  }

  async function handleStatusChange(e) {
    setError('')
    setMessage('')

    try {
      await setVendorOpen(vendor.id, e.target.checked)
      setMessage('Shop status updated successfully.')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `PERMANENT DELETE\n\nAre you sure you want to permanently delete "${vendor.name}" and all its menu items?\n\nThis action cannot be undone. Existing order history and user accounts will be preserved.`
    )

    if (!confirmed) return

    setDeleting(true)
    setError('')
    setMessage('')

    try {
      const result = await deleteVendor(vendor.id)

      setMessage(
        `${vendor.name} and ${result.deletedMenuItems} menu item(s) have been deleted.`
      )

      if (onDeleted) {
        onDeleted(vendor.id)
      }
    } catch (err) {
      setError(`Unable to delete vendor: ${err.message}`)
      setDeleting(false)
    }
  }

  return (
    <section className="admin-vendor-details">

      {/* SHOP INFORMATION */}
      <div className="card admin-shop-card">
        <div className="row">
          <h3>{vendor.name}</h3>

          {!editing && (
            <button
              type="button"
              className="btn btn-small"
              onClick={() => {
                setEditing(true)
                setError('')
                setMessage('')
              }}
              disabled={deleting}
            >
              Edit details
            </button>
          )}
        </div>

        {editing ? (
          <form className="form" onSubmit={handleSave}>
            <label htmlFor="adminShopName">
              Shop name
            </label>

            <input
              id="adminShopName"
              name="name"
              value={values.name}
              onChange={handleChange}
              required
            />

            <label htmlFor="adminShopLocation">
              Location
            </label>

            <input
              id="adminShopLocation"
              name="location"
              value={values.location}
              onChange={handleChange}
              required
            />

            <label htmlFor="adminShopHours">
              Opening hours
            </label>

            <input
              id="adminShopHours"
              name="openHours"
              value={values.openHours}
              onChange={handleChange}
              required
            />

            <div className="row">
              <button
                type="submit"
                className="btn btn-small"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save changes'}
              </button>

              <button
                type="button"
                className="btn btn-small btn-outline"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <p>
              <strong>Location:</strong> {vendor.location}
            </p>

            <p>
              <strong>Opening hours:</strong> {vendor.openHours}
            </p>
          </>
        )}

        <div className="admin-shop-status">
          <label>
            <input
              type="checkbox"
              checked={vendor.isOpen === true}
              onChange={handleStatusChange}
              disabled={deleting}
            />
            Open now
          </label>

          <span className="muted">
            Current status: {vendor.isOpen ? 'Open' : 'Closed'}
          </span>
        </div>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="admin-success" role="status">
            {message}
          </p>
        )}
      </div>

      {/* MENU MANAGEMENT */}
      <MenuManager vendorId={vendor.id} />

      {/* PERMANENT DELETE */}
      <div className="card admin-delete-card">
        <h3>Danger zone</h3>

        <p className="muted">
          Permanently delete this vendor and all its menu items.
          Existing orders and user accounts will be preserved.
        </p>

        <button
          type="button"
          className="btn admin-delete-button"
          onClick={handleDelete}
          disabled={deleting || saving}
        >
          {deleting
            ? 'Deleting vendor...'
            : 'Permanently delete vendor'}
        </button>
      </div>

    </section>
  )
}

export default AdminVendorManager
