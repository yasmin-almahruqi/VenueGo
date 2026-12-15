import * as yup from 'yup';

// Forgot password form rules (FR-07)
export const ResetValidation = yup.object().shape({
  email: yup.string().email('Please enter a valid email address.').required('Please enter your email.'),
  code: yup
    .string()
    .matches(/^\d{6}$/, 'The code has 6 digits.')
    .required('Please enter the code from the email.'),
  password: yup
    .string()
    .required('Please enter a new password.')
    .min(8, 'The password must be at least 8 characters.')
    .matches(/^\S*$/, 'The password cannot have spaces.')
    .matches(/[A-Z]/, 'The password must have a capital letter.')
    .matches(/[a-z]/, 'The password must have a small letter.')
    .matches(/[0-9]/, 'The password must have a number.')
    .matches(/[^A-Za-z0-9\s]/, 'The password must have a special character (like ! @ # $).'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'The passwords do not match.')
    .required('Please repeat the new password.'),
});
