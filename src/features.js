
/**
 * Filter menu items based on the maximum spice level.
 *
 * Items without a spiceLevel are treated as level 0 (Not spicy).
 *
 * @param {Array} items - List of menu items
 * @param {number} maxSpiceLevel - Maximum spice level (0 to 3)
 * @returns {Array} Filtered menu items
 */
export function filterBySpiceLevel(items, maxSpiceLevel) {
  if (!Array.isArray(items)) {
    return []
  }

  return items.filter((item) => {
    const spiceLevel = item.spiceLevel ?? 0

    return spiceLevel <= maxSpiceLevel
  })
}
