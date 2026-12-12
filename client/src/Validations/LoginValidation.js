import * as yup from 'yup';

// Login form rules (FR-02)
export const LoginValidation = yup.object().shape({
  email: yup.string().email('Please enter a valid email address.').required('Please enter your email.'),
  password: yup.string().required('Please enter your password.'),
});
