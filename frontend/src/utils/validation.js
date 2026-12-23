const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  const value = (email || '').trim();
  if (!value) return 'Email address is required.';
  if (!EMAIL_REGEX.test(value)) return 'Enter a valid email address.';
  return '';
}

export function validateFullName(name) {
  const value = (name || '').trim();
  if (!value) return 'Full name is required.';
  if (value.length < 2) return 'Full name must be at least 2 characters.';
  if (value.length > 80) return 'Full name must be 80 characters or fewer.';
  return '';
}

export function getPasswordRequirements(password = '') {
  return [
    { id: 'length', label: 'At least 8 characters', met: password.length >= 8 },
    { id: 'letter', label: 'At least one letter', met: /[A-Za-z]/.test(password) },
    { id: 'number', label: 'At least one number', met: /\d/.test(password) },
  ];
}

export function validateSignUpPassword(password) {
  if (!password) return 'Password is required.';
  const reqs = getPasswordRequirements(password);
  const failed = reqs.find((r) => !r.met);
  if (failed) {
    return `Password must include: ${failed.label.toLowerCase()}.`;
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return '';
}

export function getInitials(name, email) {
  const source = (name || '').trim();
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return 'ST';
}

export function getDisplayFirstName(name, email) {
  const trimmed = (name || '').trim();
  if (trimmed) return trimmed;
  if (email) return email.split('@')[0];
  return 'Student';
}
