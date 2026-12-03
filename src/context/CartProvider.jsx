
import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { lineKey } from '../utils/lineKey.js'

export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])

  // Add item to cart
  const addToCart = useCallback((item, choice = {}) => {
    const newLine = { item, qty: 1, ...choice }
    const key = lineKey(newLine)

    setCart((prev) => {
      const exists = prev.some((line) => lineKey(line) === key)

      if (exists) {
        return prev.map((line) =>
          lineKey(line) === key
            ? { ...line, qty: line.qty + 1 }
            : line,
        )
      }

      return [...prev, newLine]
    })
  }, [setCart])

  // Change item quantity
  const changeQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((line) =>
          lineKey(line) === key
            ? { ...line, qty: line.qty + delta }
            : line,
        )
        .filter((line) => line.qty > 0),
    )
  }, [setCart])

  // Remove item from cart
  const removeFromCart = useCallback((key) => {
    setCart((prev) =>
      prev.filter((line) => lineKey(line) !== key),
    )
  }, [setCart])

  // Clear cart after logout or successful order placement
  const clearCart = useCallback(() => {
    setCart([])
  }, [setCart])

  // Memoise cart calculations and context value
  const value = useMemo(() => {
    const count = cart.reduce(
      (sum, line) => sum + line.qty,
      0,
    )

    const total = cart.reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0,
    )

    return {
      cart,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      clearCart,
    }
  }, [cart, addToCart, changeQty, removeFromCart, clearCart])

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}