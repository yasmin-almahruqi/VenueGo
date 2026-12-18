// Unit tests for the register validation (the yup schema RegisterValidation)
import { RegisterValidation } from '../RegisterValidation';

const valid = {
  role: 'customer',
  name: 'Yasmin Al Mahruqi',
  email: 'yasmin@gmail.com',
  phone: '9123 4567',
  password: 'Venue@2026',
  confirmPassword: 'Venue@2026',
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

  test('accepts only a real Omani mobile number', async () => {
    expect(await errorOf('phone', { ...valid, phone: '1234' })).toBe('Please enter a valid Omani mobile number.');
    expect(await errorOf('phone', { ...valid, phone: '70000000' })).toBe('Please enter a valid Omani mobile number.');
    expect(await errorOf('phone', { ...valid, phone: '7123 4567' })).toBeUndefined();
    expect(await errorOf('phone', { ...valid, phone: '+968 9123 4567' })).toBeUndefined();
  });

  test('accepts only letters and spaces in the full name', async () => {
    expect(await errorOf('name', { ...valid, name: 'Yasmin2' })).toBe('The name can only have letters and spaces.');
    expect(await errorOf('name', { ...valid, name: 'Yasmin@' })).toBe('The name can only have letters and spaces.');
    expect(await errorOf('name', { ...valid, name: 'yasmin AL mahruqi' })).toBeUndefined();
  });

  test('accepts any email provider but no spaces', async () => {
    expect(await errorOf('email', { ...valid, email: 'yasmin@hotmail.com' })).toBeUndefined();
    expect(await errorOf('email', { ...valid, email: 'yasmin@utas.edu.om' })).toBeUndefined();
    expect(await errorOf('email', { ...valid, email: 'yasmin@hotmail' })).toBe('Please enter a valid email address.');
    expect(await errorOf('email', { ...valid, email: 'yas min@gmail.com' })).toBe('The email cannot have spaces.');
  });

  test('accepts only a strong password', async () => {
    expect(await errorOf('password', { ...valid, password: 'Ab@1' })).toBe('The password must be at least 8 characters.');
    expect(await errorOf('password', { ...valid, password: 'Venue @2026' })).toBe('The password cannot have spaces.');
    expect(await errorOf('password', { ...valid, password: 'venue@2026' })).toBe('The password must have a capital letter.');
    expect(await errorOf('password', { ...valid, password: 'VENUE@2026' })).toBe('The password must have a small letter.');
    expect(await errorOf('password', { ...valid, password: 'Venue@abcd' })).toBe('The password must have a number.');
    expect(await errorOf('password', { ...valid, password: 'Venue2026' })).toBe('The password must have a special character (like ! @ # $).');
  });

  test('rejects passwords that do not match', async () => {
    expect(await errorOf('confirmPassword', { ...valid, confirmPassword: 'other-pass' })).toBe('The passwords do not match.');
  });

  test('accepts only Customer or Venue Owner as the role', async () => {
    expect(await errorOf('role', { ...valid, role: 'admin' })).toBe('Please choose Customer or Venue Owner.');
  });
});
