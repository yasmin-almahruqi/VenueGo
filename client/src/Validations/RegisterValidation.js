import * as yup from 'yup';

// Omani mobile number: 8 digits that start with a range used in Oman (National Numbering Plan of the TRA):
// 71, 72, 74 to 79, 901 to 909 and 91 to 99. Not used: 70, 73 and 900.
const PHONE_RE = /^(7[124-9]\d|9[1-9]\d|90[1-9])\d{5}$/;

// Removes the spaces and the country code: "+968 9123 4567" becomes "91234567"
export const cleanPhone = (phone) => (phone || '').replace(/\s/g, '').replace(/^\+968/, '');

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
  // Any valid email with no spaces (the end must be like .com or .om)
  email: yup.string().required('Please enter your email.').matches(/^\S+$/, 'The email cannot have spaces.').email('Please enter a valid email address.').matches(/\.[A-Za-z]{2,}$/, 'Please enter a valid email address.'),
  // Spaces and +968 are allowed
  phone: yup
    .string()
    .required('Please enter your phone number.')
    .test('omani-phone', 'Please enter a valid Omani mobile number (example: 9123 4567).', (value) => PHONE_RE.test(cleanPhone(value))),
  // Strong password: 8+ characters, capital, small, number, special character, no spaces
  password: yup.string().required('Please enter a password.').min(8, 'The password must be at least 8 characters.').matches(/^\S+$/, 'The password cannot have spaces.').matches(/[A-Z]/, 'The password must have a capital letter.').matches(/[a-z]/, 'The password must have a small letter.').matches(/[0-9]/, 'The password must have a number.').matches(/[^A-Za-z0-9]/, 'The password must have a special character (like ! @ # $).'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'The passwords do not match.')
    .required('Please repeat the password.'),
});