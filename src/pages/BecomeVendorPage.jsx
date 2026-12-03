
import { useState } from 'react'
import { Link } from 'react-router'

import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  applyAsVendor,
  subscribeToMyVendor,
} from '../services/vendors.js'

import { Loading } from '../components/Status.jsx'

function BecomeVendorPage() {
  const { user } = useAuth()

  const {
    data: myVendor,
    loading,
    error: subscriptionError,
  } = useSubscription(
    subscribeToMyVendor,
    [user?.uid]
  )

  const [values, setValues] = useState({
    name: '',
    location: '',
    openHours: '',
  })

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <Loading />

  if (subscriptionError) {
    return <p className="field-error">{subscriptionError}</p>
  }

  if (myVendor) {
    return myVendor.approved ? (
      <p>
        Your shop has been approved! Go to your{' '}
        <Link to="/dashboard">dashboard</Link>.
      </p>
    ) : (
      <p className="muted">
        Your application is waiting for an admin.
      </p>
    )
  }

  function handleChange(e) {
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (
      Object.values(values).some(
        (value) => value.trim() === ''
      )
    ) {
      setError('Please fill in all three fields.')
      return
    }

    setSubmitting(true)

    try {
      await applyAsVendor(user, {
        name: values.name.trim(),
        location: values.location.trim(),
        openHours: values.openHours.trim(),
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="card form"
      onSubmit={handleSubmit}
    >
      <h2 className="section-title">
        Open a shop on CampusEats
      </h2>

      <label htmlFor="name">Shop name</label>
      <input
        id="name"
        name="name"
        value={values.name}
        onChange={handleChange}
        required
      />

      <label htmlFor="location">Location</label>
      <input
        id="location"
        name="location"
        value={values.location}
        onChange={handleChange}
        required
      />

      <label htmlFor="openHours">Opening hours</label>
      <input
        id="openHours"
        name="openHours"
        value={values.openHours}
        onChange={handleChange}
        required
      />

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn"
        disabled={submitting}
      >
        {submitting ? 'Submitting...' : 'Apply'}
      </button>
    </form>
  )
}

export default BecomeVendorPage
