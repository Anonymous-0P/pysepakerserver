// Email validation
export function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Password validation (min 6 chars)
export function isValidPassword(password) {
  return password.length >= 6;
}

// Required field validation
export function isRequired(value) {
  return value !== null && value !== undefined && value !== "";
}
