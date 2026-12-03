
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MenuItemCard from '../components/MenuItemCard.jsx'

const item = {
  id: 'x1',
  name: 'Nasi Lemak Ayam',
  description: 'Coconut rice',
  price: 7.5,
  category: 'Rice',
  available: true,
  spiceLevel: 2,
}

describe('MenuItemCard', () => {
  it('shows the name and the price with two decimals', () => {
    render(
      <MenuItemCard
        item={item}
        onAdd={() => {}}
      />,
    )

    expect(
      screen.getByText('Nasi Lemak Ayam'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('RM 7.50'),
    ).toBeInTheDocument()
  })

  it('calls onAdd with the item when Add to cart is clicked', async () => {
    const onAdd = vi.fn()
    const user = userEvent.setup()

    render(
      <MenuItemCard
        item={item}
        onAdd={onAdd}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: 'Add to cart' }),
    )

    expect(onAdd).toHaveBeenCalledWith(item, { spice: 2 })
  })

  it('disables the button when the item is sold out', () => {
    render(
      <MenuItemCard
        item={{ ...item, available: false }}
        onAdd={() => {}}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Sold out' }),
    ).toBeDisabled()
  })
})
