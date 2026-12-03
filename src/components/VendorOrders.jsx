
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToVendorOrders,
  updateOrderStatus,
  STATUSES,
} from '../services/orders.js'

function VendorOrders({ ownerUid }) {
  const {
    data: orders = [],
    loading,
    error,
  } = useSubscription(
    subscribeToVendorOrders,
    [ownerUid],
    []
  )

  const active = orders.filter(
    (order) => order.status !== 'Collected'
  )

  if (loading) return <p>Loading orders...</p>

  if (error) {
    return <p className="field-error">{error}</p>
  }

  return (
    <div className="card">
      <h3>Incoming orders ({active.length})</h3>

      {active.length === 0 ? (
        <p className="muted">No incoming orders yet.</p>
      ) : (
        <ul className="cart-list">
          {active.map((order) => {
            const currentIndex = STATUSES.indexOf(order.status)

            const next =
              currentIndex >= 0
                ? STATUSES[currentIndex + 1]
                : null

            return (
              <li key={order.id} className="cart-line">
                <p className="cart-name">
                  {order.studentName} · {order.pickupTime}
                </p>

                <p className="muted">
                  {order.items
                    .map(
                      (item) =>
                        `${item.qty}× ${item.name}`
                    )
                    .join(', ')}
                </p>

                <p className="tag">{order.status}</p>

                {next && (
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() =>
                      updateOrderStatus(order.id, next)
                    }
                  >
                    Mark {next}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default VendorOrders
