const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Each validator returns an errors object: { fieldName: "message" }. Empty = valid.

export const validateLogin = ({ email, password }) => {
  const errors = {}
  if (!email.trim()) errors.email = 'Email is required'
  else if (!EMAIL_REGEX.test(email)) errors.email = 'Enter a valid email address'
  if (!password) errors.password = 'Password is required'
  return errors
}

export const validateSignup = ({ username, email, password, confirmPassword }) => {
  const errors = {}

  if (!username.trim()) errors.username = 'Username is required'
  else if (username.trim().length < 3) errors.username = 'Username must be at least 3 characters'

  if (!email.trim()) errors.email = 'Email is required'
  else if (!EMAIL_REGEX.test(email)) errors.email = 'Enter a valid email address'

  if (!password) errors.password = 'Password is required'
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters'

  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match'

  return errors
}
