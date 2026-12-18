
import { describe, it, expect } from 'vitest'
import { filterBySpiceLevel } from '../features.js'

const menuItems = [
  {
    id: '1',
    name: 'Plain Rice',
    spiceLevel: 0,
  },
  {
    id: '2',
    name: 'Chicken Soup',
    spiceLevel: 1,
  },
  {
    id: '3',
    name: 'Spicy Noodles',
    spiceLevel: 2,
  },
  {
    id: '4',
    name: 'Hot Chicken',
    spiceLevel: 3,
  },
  {
    id: '5',
    name: 'Fruit Juice',
  },
]

describe('filterBySpiceLevel', () => {
  it('shows only level 0 items when maximum spice level is 0', () => {
    const result = filterBySpiceLevel(menuItems, 0)

    expect(result.map((item) => item.id)).toEqual(['1', '5'])
  })

  it('shows all items when maximum spice level is 3', () => {
    const result = filterBySpiceLevel(menuItems, 3)

    expect(result).toHaveLength(5)
  })

  it('includes items without a spiceLevel as level 0', () => {
    const result = filterBySpiceLevel(menuItems, 0)

    expect(result).toContainEqual({
      id: '5',
      name: 'Fruit Juice',
    })
  })
})
