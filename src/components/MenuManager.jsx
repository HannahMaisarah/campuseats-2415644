
import { useState } from 'react'

import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToMenu,
  addMenuItem,
  updateMenuItem,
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
  const [editingId, setEditingId] = useState(null)
  const [editValues, setEditValues] = useState(EMPTY)

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)

  function handleChange(e) {
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  function handleEditChange(e) {
    setEditValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  function validate(item) {
    const price = Number(item.price)
    const spice = Number(item.spiceLevel)

    if (!item.name.trim() || !item.category.trim() || price <= 0) {
      return 'Name, category and a price above 0 are required.'
    }

    if (
      !Number.isInteger(spice) ||
      spice < 0 ||
      spice > 3
    ) {
      return 'Spice level must be between 0 and 3.'
    }

    return ''
  }

  async function handleAdd(e) {
    e.preventDefault()
    setError('')

    const validationError = validate(values)

    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)

    try {
      await addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        price: Number(values.price),
        spiceLevel: Number(values.spiceLevel),
        photoUrl: values.photoUrl.trim() || null,
      })

      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditValues({
      name: item.name || '',
      description: item.description || '',
      price: String(item.price ?? ''),
      category: item.category || '',
      photoUrl: item.photoUrl || '',
      spiceLevel: String(item.spiceLevel ?? 0),
    })
    setError('')
  }

  function cancelEdit() {
    setEditingId(null)
    setEditValues(EMPTY)
    setError('')
  }

  async function handleSaveEdit(e, itemId) {
    e.preventDefault()
    setError('')

    const validationError = validate(editValues)

    if (validationError) {
      setError(validationError)
      return
    }

    setSavingEdit(true)

    try {
      await updateMenuItem(vendorId, itemId, editValues)
      setEditingId(null)
      setEditValues(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleAvailability(itemId, available) {
    setError('')

    try {
      await setItemAvailable(vendorId, itemId, available)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(itemId) {
    if (!window.confirm('Delete this menu item?')) return

    setError('')

    try {
      await deleteMenuItem(vendorId, itemId)

      if (editingId === itemId) {
        cancelEdit()
      }
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <p className="muted">Loading menu...</p>

  return (
    <div className="dash-grid admin-menu-grid">

      {/* Existing menu */}
      <div className="card">
        <h3>Manage menu</h3>

        {menuError && (
          <p className="field-error" role="alert">
            {menuError}
          </p>
        )}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {menu.length === 0 ? (
          <p className="muted">No menu items yet.</p>
        ) : (
          <ul className="cart-list">
            {menu.map((item) => (
              <li className="cart-line admin-menu-line" key={item.id}>
                {editingId === item.id ? (
                  <form
                    className="form admin-edit-menu-form"
                    onSubmit={(e) => handleSaveEdit(e, item.id)}
                  >
                    <h4>Edit menu item</h4>

                    <label>Name</label>
                    <input
                      name="name"
                      value={editValues.name}
                      onChange={handleEditChange}
                      required
                    />

                    <label>Description</label>
                    <input
                      name="description"
                      value={editValues.description}
                      onChange={handleEditChange}
                    />

                    <label>Price (RM)</label>
                    <input
                      name="price"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={editValues.price}
                      onChange={handleEditChange}
                      required
                    />

                    <label>Category</label>
                    <input
                      name="category"
                      value={editValues.category}
                      onChange={handleEditChange}
                      required
                    />

                    <label>Photo URL</label>
                    <input
                      name="photoUrl"
                      value={editValues.photoUrl}
                      onChange={handleEditChange}
                    />

                    <label>Spice level</label>
                    <select
                      name="spiceLevel"
                      value={editValues.spiceLevel}
                      onChange={handleEditChange}
                    >
                      <option value="0">0 - Not spicy</option>
                      <option value="1">1 - Mild</option>
                      <option value="2">2 - Medium</option>
                      <option value="3">3 - Very spicy</option>
                    </select>

                    <div className="row">
                      <button
                        type="submit"
                        className="btn btn-small"
                        disabled={savingEdit}
                      >
                        {savingEdit ? 'Saving...' : 'Save'}
                      </button>

                      <button
                        type="button"
                        className="btn btn-small btn-outline"
                        onClick={cancelEdit}
                        disabled={savingEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div>
                      <p className="cart-name">
                        {item.name} · RM{' '}
                        {Number(item.price).toFixed(2)}
                      </p>

                      <p className="muted">
                        Spice level: {item.spiceLevel ?? 0}
                      </p>
                    </div>

                    <label>
                      <input
                        type="checkbox"
                        checked={item.available !== false}
                        onChange={(e) =>
                          handleAvailability(item.id, e.target.checked)
                        }
                      />
                      Available
                    </label>

                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => startEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="link danger"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Add menu item */}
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
              min={field === 'price' ? '0.01' : undefined}
              step={field === 'price' ? '0.01' : undefined}
              value={values[field]}
              onChange={handleChange}
            />
          )
        )}

        <label htmlFor={`spiceLevel-${vendorId}`}>
          Spice level
        </label>

        <select
          id={`spiceLevel-${vendorId}`}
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
