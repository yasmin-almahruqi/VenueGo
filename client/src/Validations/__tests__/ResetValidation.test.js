// Unit tests for the forgot password validation (the yup schema ResetValidation)
import { ResetValidation } from '../ResetValidation';

const valid = { email: 'yasmin@example.com', code: '482913', password: 'newpass2026', confirmPassword: 'newpass2026' };

async function errorOf(field, values) {
  try {
    await ResetValidation.validateAt(field, values);
    return undefined;
  } catch (err) {
    return err.message;
  }
}

describe('ResetValidation', () => {
  test('accepts a correct form', async () => {
    await expect(ResetValidation.isValid(valid)).resolves.toBe(true);
  });

  test('accepts only a code of 6 digits', async () => {
    expect(await errorOf('code', { ...valid, code: '1234' })).toBe('The code has 6 digits.');
    expect(await errorOf('code', { ...valid, code: '12ab56' })).toBe('The code has 6 digits.');
  });

  test('rejects a new password shorter than 8 characters', async () => {
    expect(await errorOf('password', { ...valid, password: 'abc' })).toBe('The password must be at least 8 characters.');
  });

  test('rejects new passwords that do not match', async () => {
    expect(await errorOf('confirmPassword', { ...valid, confirmPassword: 'different1' })).toBe('The passwords do not match.');
  });
});
