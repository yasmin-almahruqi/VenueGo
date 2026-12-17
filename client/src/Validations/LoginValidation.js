import * as yup from 'yup';

// Login form rules (FR-02)
export const LoginValidation = yup.object().shape({
  // Any valid email with no spaces (the end must be like .com or .om)
  email: yup.string().required('Please enter your email.').matches(/^\S+$/, 'The email cannot have spaces.').email('Please enter a valid email address.').matches(/\.[A-Za-z]{2,}$/, 'Please enter a valid email address.'),
  password: yup.string().required('Please enter your password.'),
});
