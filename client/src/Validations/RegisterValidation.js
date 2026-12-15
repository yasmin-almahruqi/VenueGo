import * as yup from 'yup';

// Register form rules (FR-01)
export const RegisterValidation = yup.object().shape({
  role: yup.string().oneOf(['customer', 'owner'], 'Please choose Customer or Venue Owner.').required('Please choose Customer or Venue Owner.'),
  // Letters and spaces only, no numbers or symbols
  name: yup
    .string()
    .trim()
    .matches(/^[A-Za-z ]+$/, 'The name can only have letters and spaces.')
    .min(3, 'Please enter your full name.')
    .required('Please enter your full name.'),
  // Gmail address with no spaces
  email: yup.string().required('Please enter your email.').matches(/^\S+$/, 'The email cannot have spaces.').email('Please enter a valid email address.').matches(/@gmail\.com$/i, 'Please use a Gmail address (example@gmail.com).'),
  // Omani mobile number: 8 digits starting with 7 or 9 (spaces are allowed)
  phone: yup
    .string()
    .required('Please enter your phone number.')
    .test('omani-phone', 'Please enter a valid Omani phone number (8 digits).', (value) => /^[79]\d{7}$/.test((value || '').replace(/\s/g, ''))),
  // Strong password: 8+ characters, capital, small, number, special character, no spaces
  password: yup.string().required('Please enter a password.').min(8, 'The password must be at least 8 characters.').matches(/^\S+$/, 'The password cannot have spaces.').matches(/[A-Z]/, 'The password must have a capital letter.').matches(/[a-z]/, 'The password must have a small letter.').matches(/[0-9]/, 'The password must have a number.').matches(/[^A-Za-z0-9]/, 'The password must have a special character (like ! @ # $).'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'The passwords do not match.')
    .required('Please repeat the password.'),
});