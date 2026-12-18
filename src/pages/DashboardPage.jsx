import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToMyVendor,
  setVendorOpen,
  updateVendor,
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

  const [shopValues, setShopValues] = useState({
    name: '',
    location: '',
    openHours: '',
  })

  const [editingShop, setEditingShop] = useState(false)
  const [savingShop, setSavingShop] = useState(false)
  const [shopMessage, setShopMessage] = useState('')
  const [shopError, setShopError] = useState('')

  const [statusError, setStatusError] = useState('')

  useEffect(() => {
    if (vendor) {
      setShopValues({
        name: vendor.name || '',
        location: vendor.location || '',
        openHours: vendor.openHours || '',
      })
    }
  }, [vendor])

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

  function handleShopChange(e) {
    setShopValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  async function handleSaveShop(e) {
    e.preventDefault()
    setShopError('')
    setShopMessage('')

    if (
      !shopValues.name.trim() ||
      !shopValues.location.trim() ||
      !shopValues.openHours.trim()
    ) {
      setShopError('Please fill in all shop details.')
      return
    }

    setSavingShop(true)

    try {
      await updateVendor(vendor.id, shopValues)
      setEditingShop(false)
      setShopMessage('Shop details updated successfully.')
    } catch (err) {
      setShopError(err.message)
    } finally {
      setSavingShop(false)
    }
  }

  async function handleShopStatus(e) {
    setStatusError('')

    try {
      await setVendorOpen(vendor.id, e.target.checked)
    } catch (err) {
      setStatusError(err.message)
    }
  }

  function handleCancelShopEdit() {
    setShopValues({
      name: vendor.name || '',
      location: vendor.location || '',
      openHours: vendor.openHours || '',
    })

    setEditingShop(false)
    setShopError('')
    setShopMessage('')
  }

  return (
    <section>
      <h2 className="section-title">
        {vendor.name} dashboard
      </h2>

      {/* Shop status */}
      <div className="card">
        <h3>Shop status</h3>

        <label>
          <input
            type="checkbox"
            checked={vendor.isOpen === true}
            onChange={handleShopStatus}
          />
          Open now
        </label>

        <p className="muted">
          Current status: {vendor.isOpen ? 'Open' : 'Closed'}
        </p>

        {statusError && (
          <p className="field-error" role="alert">
            {statusError}
          </p>
        )}
      </div>

      {/* Edit shop details */}
      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="row">
          <h3>Edit shop details</h3>

          {!editingShop && (
            <button
              type="button"
              className="btn btn-small"
              onClick={() => {
                setEditingShop(true)
                setShopMessage('')
                setShopError('')
              }}
            >
              Edit details
            </button>
          )}
        </div>

        {editingShop ? (
          <form
            className="form"
            onSubmit={handleSaveShop}
          >
            <label htmlFor="shopName">Shop name</label>
            <input
              id="shopName"
              name="name"
              value={shopValues.name}
              onChange={handleShopChange}
              required
            />

            <label htmlFor="shopLocation">Location</label>
            <input
              id="shopLocation"
              name="location"
              value={shopValues.location}
              onChange={handleShopChange}
              required
            />

            <label htmlFor="shopOpenHours">Opening hours</label>
            <input
              id="shopOpenHours"
              name="openHours"
              value={shopValues.openHours}
              onChange={handleShopChange}
              required
            />

            {shopError && (
              <p className="field-error" role="alert">
                {shopError}
              </p>
            )}

            <div className="row">
              <button
                type="submit"
                className="btn btn-small"
                disabled={savingShop}
              >
                {savingShop ? 'Saving...' : 'Save changes'}
              </button>

              <button
                type="button"
                className="btn btn-small btn-outline"
                onClick={handleCancelShopEdit}
                disabled={savingShop}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <p><strong>Shop name:</strong> {vendor.name}</p>
            <p><strong>Location:</strong> {vendor.location}</p>
            <p><strong>Opening hours:</strong> {vendor.openHours}</p>
          </>
        )}

        {shopMessage && (
          <p className="muted" role="status">
            {shopMessage}
          </p>
        )}
      </div>

      {/* Incoming orders */}
      <VendorOrders ownerUid={user.uid} />

      {/* Menu management */}
      <MenuManager vendorId={vendor.id} />
    </section>
  )
}

export default DashboardPage
