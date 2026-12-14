import * as yup from 'yup';

// Login form rules (FR-02)
export const LoginValidation = yup.object().shape({
  // Gmail address with no spaces
  email: yup.string().required('Please enter your email.').matches(/^\S+$/, 'The email cannot have spaces.').email('Please enter a valid email address.').matches(/@gmail\.com$/i, 'Please use a Gmail address (example@gmail.com).'),
  password: yup.string().required('Please enter your password.'),
});
