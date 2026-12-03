
export function validateCheckout(values) {
  const errors = {}

  if (values.name.trim().length < 3) {
    errors.name = 'Please enter your full name.'
  }

  if (!values.mahallah) {
    errors.mahallah = 'Please select your Mahallah.'
  }

  if (!values.pickupTime) {
    errors.pickupTime = 'Please select your pickup time.'
  } else if (
    values.pickupTime < '07:00' ||
    values.pickupTime > '22:00'
  ) {
    errors.pickupTime = 'Pickup time must be between 07:00 and 22:00.'
  }

  return errors
}
