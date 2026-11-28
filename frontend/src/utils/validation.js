// Form validations
export function validateEmail(email) {
  if (!email) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email.trim())) {
    return 'Please enter a valid email address';
  }
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Password is required';
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}

export function validatePhone(phone) {
  if (!phone) return 'Phone number is required';
  const clean = phone.replace(/[^0-9]/g, '');
  if (clean.length < 10) {
    return 'Please enter a valid 10-digit phone number';
  }
  return null;
}

export function validateRequired(value, fieldName = 'This field') {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return `${fieldName} is required`;
  }
  return null;
}
