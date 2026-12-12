// Unit tests for the register validation (the yup schema RegisterValidation)
import { RegisterValidation } from '../RegisterValidation';

const valid = {
  role: 'customer',
  name: 'Yasmin Al Mahruqi',
  email: 'yasmin@example.com',
  phone: '9123 4567',
  password: 'venuego2026',
  confirmPassword: 'venuego2026',
};

// Returns the error message of one field, or undefined when the field is valid
async function errorOf(field, values) {
  try {
    await RegisterValidation.validateAt(field, values);
    return undefined;
  } catch (err) {
    return err.message;
  }
}

describe('RegisterValidation', () => {
  test('accepts a correct form', async () => {
    await expect(RegisterValidation.isValid(valid)).resolves.toBe(true);
  });

  test('rejects an empty form', async () => {
    const empty = { role: '', name: '', email: '', phone: '', password: '', confirmPassword: '' };
    await expect(RegisterValidation.isValid(empty)).resolves.toBe(false);
  });

  test('rejects a wrong email format', async () => {
    expect(await errorOf('email', { ...valid, email: 'yasmin@' })).toBe('Please enter a valid email address.');
  });

  test('accepts only an Omani mobile number', async () => {
    expect(await errorOf('phone', { ...valid, phone: '1234' })).toBe('Please enter a valid Omani phone number (8 digits).');
    expect(await errorOf('phone', { ...valid, phone: '7123 4567' })).toBeUndefined();
  });

  test('rejects a password shorter than 8 characters', async () => {
    expect(await errorOf('password', { ...valid, password: 'abc123' })).toBe('The password must be at least 8 characters.');
  });

  test('rejects passwords that do not match', async () => {
    expect(await errorOf('confirmPassword', { ...valid, confirmPassword: 'other-pass' })).toBe('The passwords do not match.');
  });

  test('accepts only Customer or Venue Owner as the role', async () => {
    expect(await errorOf('role', { ...valid, role: 'admin' })).toBe('Please choose Customer or Venue Owner.');
  });
});
