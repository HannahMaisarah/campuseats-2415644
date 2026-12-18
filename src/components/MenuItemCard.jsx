
import { memo, useState } from 'react'
import OptionPicker from './OptionPicker.jsx'
import {
  SPICE_LABELS,
  TEMP_LABELS,
  defaultTemp,
  hasSpiceChoice,
  isDrink,
} from '../utils/spice.js'

const SPICE_OPTIONS = SPICE_LABELS.map((label, level) => ({
  value: level,
  label: label === 'Not spicy' ? 'None' : label,
}))

const TEMP_OPTIONS = Object.entries(TEMP_LABELS).map(([value, label]) => ({
  value,
  label,
}))

function MenuItemCard({ item, onAdd }) {
  const {
    name,
    description,
    price,
    category,
    spiceLevel,
    photoUrl,
  } = item

  const available = item.available !== false
  const food = hasSpiceChoice(item)
  const drink = isDrink(item)

  const [spice, setSpice] = useState(spiceLevel ?? 0)
  const [temp, setTemp] = useState(() => defaultTemp(item))
  const [imageFailed, setImageFailed] = useState(false)

  function handleAdd() {
    if (food) onAdd(item, { spice })
    else if (drink) onAdd(item, { temp })
    else onAdd(item, {})
  }

  const spiceLabel =
    Number.isInteger(spiceLevel) && spiceLevel >= 0 && spiceLevel <= 3
      ? SPICE_LABELS[spiceLevel]
      : 'Unknown'

  return (
    <article className="card menu-item">

      {/* Display menu item image */}
      {photoUrl && !imageFailed ? (
        <img
          className="photo"
          src={photoUrl}
          alt={name}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="thumb menu-image-placeholder">
          {name.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="menu-item-top">
        <div className="tags">
          {category && <span className="tag">{category}</span>}

          <span className="tag spice">
            Spice: {spiceLabel}
          </span>
        </div>
      </div>

      <h3>{name}</h3>

      <p className="muted desc">{description}</p>

      <p className="price">
        RM {Number(price).toFixed(2)}
      </p>

      <div className="menu-item-actions">

        {food && (
          <OptionPicker
            label="Spice level"
            options={SPICE_OPTIONS}
            value={spice}
            onChange={setSpice}
          />
        )}

        {drink && (
          <OptionPicker
            label="Serve"
            options={TEMP_OPTIONS}
            value={temp}
            onChange={setTemp}
          />
        )}

        <button
          type="button"
          className="btn"
          disabled={!available}
          onClick={handleAdd}
        >
          {available ? 'Add to cart' : 'Sold out'}
        </button>

      </div>
    </article>
  )
}

export default memo(MenuItemCard)
