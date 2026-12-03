
import { useEffect, useMemo, useState } from 'react'

import {
  subscribeToVendor,
  subscribeToMenu,
} from '../services/vendors.js'

import { filterBySpiceLevel } from '../features.js'

export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined)
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  // Maximum spice level selected by the user
  const [maxSpiceLevel, setMaxSpiceLevel] = useState(3)

  useEffect(() => {
    setVendor(undefined)
    setMenu([])
    setError(null)

    const stopVendor = subscribeToVendor(
      vendorId,
      setVendor,
      (err) => setError(err.message)
    )

    // Subscribe to all menu items.
    // Filtering is handled locally by filterBySpiceLevel().
    const stopMenu = subscribeToMenu(
      vendorId,
      setMenu,
      (err) => setError(err.message)
    )

    // Clean up both Firestore listeners
    return () => {
      stopVendor()
      stopMenu()
    }
  }, [vendorId])

  // Apply the selected spice-level filter
  const filteredMenu = useMemo(
    () => filterBySpiceLevel(menu, maxSpiceLevel),
    [menu, maxSpiceLevel]
  )

  return {
    vendor,
    menu: filteredMenu,
    loading: vendor === undefined && !error,
    error,
    maxSpiceLevel,
    setMaxSpiceLevel,
  }
}
