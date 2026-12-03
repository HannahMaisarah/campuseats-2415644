
import { useState } from 'react'

import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  deleteMenuItem,
} from '../services/vendors.js'

const EMPTY = {
  name: '',
  description: '',
  price: '',
  category: '',
  photoUrl: '',
  spiceLevel: '0',
}

function MenuManager({ vendorId }) {
  const {
    data: menu = [],
    loading,
    error: menuError,
  } = useSubscription(
    subscribeToMenu,
    [vendorId],
    []
  )

  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  async function handleAdd(e) {
    e.preventDefault()
    setError('')

    const price = Number(values.price)
    const spiceLevel = Number(values.spiceLevel)

    if (!values.name.trim() || !(price > 0)) {
      setError('Name and a price above 0 are required.')
      return
    }

    if (
      !Number.isInteger(spiceLevel) ||
      spiceLevel < 0 ||
      spiceLevel > 3
    ) {
      setError('Spice level must be between 0 and 3.')
      return
    }

    setSubmitting(true)

    try {
      await addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        price,
        spiceLevel,
      })

      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p>Loading menu...</p>

  return (
    <div className="dash-grid">
      <div className="card">
        <h3>Manage menu</h3>

        {menuError && (
          <p className="field-error">{menuError}</p>
        )}

        {menu.length === 0 ? (
          <p className="muted">No menu items yet.</p>
        ) : (
          <ul className="cart-list">
            {menu.map((item) => (
              <li key={item.id} className="cart-line">
                <p className="cart-name">
                  {item.name} · RM{' '}
                  {Number(item.price).toFixed(2)}
                </p>

                <p className="muted">
                  Spice level: {item.spiceLevel ?? 0}
                </p>

                <label>
                  <input
                    type="checkbox"
                    checked={item.available !== false}
                    onChange={(e) =>
                      setItemAvailable(
                        vendorId,
                        item.id,
                        e.target.checked
                      )
                    }
                  />
                  Available
                </label>

                <button
                  type="button"
                  className="link danger"
                  onClick={() =>
                    deleteMenuItem(vendorId, item.id)
                  }
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>

        {['name', 'description', 'price', 'category', 'photoUrl'].map(
          (field) => (
            <input
              key={field}
              name={field}
              placeholder={
                field === 'photoUrl'
                  ? 'Photo link (optional)'
                  : field
              }
              type={field === 'price' ? 'number' : 'text'}
              value={values[field]}
              onChange={handleChange}
            />
          )
        )}

        <label htmlFor="spiceLevel">
          Spice level
        </label>

        <select
          id="spiceLevel"
          name="spiceLevel"
          value={values.spiceLevel}
          onChange={handleChange}
        >
          <option value="0">0 - Not spicy</option>
          <option value="1">1 - Mild</option>
          <option value="2">2 - Medium</option>
          <option value="3">3 - Very spicy</option>
        </select>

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
          {submitting ? 'Adding...' : 'Add item'}
        </button>
      </form>
    </div>
  )
}

export default MenuManager
