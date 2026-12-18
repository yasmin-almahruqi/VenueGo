import { useEffect } from 'react';
import { Form, FormGroup, Label, Input, FormFeedback, Button, Alert } from 'reactstrap';
import { useFormik } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import { LoginValidation } from '../Validations/LoginValidation';
import { loginUser, clearMessage } from '../Features/UserSlice';
import { homeFor } from './ProtectedRoute';

// S-02 Login (A-M1F2): one login page for all users, each user goes to his or her own page
function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, message } = useSelector((state) => state.users);
  const justRegistered = location.state?.registered;
  const passwordReset = location.state?.passwordReset;

  // Removes an old error message when the page opens
  useEffect(() => {
    dispatch(clearMessage());
  }, [dispatch]);

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: LoginValidation,
    onSubmit: async (values) => {
      const result = await dispatch(loginUser({ email: values.email.trim(), password: values.password }));
      if (loginUser.fulfilled.match(result)) {
        navigate(homeFor(result.payload.role), { replace: true });
      }
    },
  });

  const hasError = (field) => formik.touched[field] && Boolean(formik.errors[field]);

  return (
    <AuthLayout heading="Welcome back to VenueGo" points={['Find verified venues near you', 'Admins go straight to the dashboard']}>
      <h2 className="card-title-lg">Log in</h2>
      <p className="text-muted small mb-3">Customers, venue owners and the admin log in here.</p>

      {justRegistered && !message && <Alert color="success" fade={false} className="py-2 small">Account created. You can log in now.</Alert>}
      {passwordReset && !message && <Alert color="success" fade={false} className="py-2 small">Your password was changed. You can log in now.</Alert>}

      <Form onSubmit={formik.handleSubmit} noValidate>
        <FormGroup>
          <Label for="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="name@example.com" {...formik.getFieldProps('email')} invalid={hasError('email')} />
          <FormFeedback>{formik.errors.email}</FormFeedback>
        </FormGroup>

        <FormGroup>
          <Label for="password">Password</Label>
          <Input id="password" name="password" type="password" placeholder="Your password" {...formik.getFieldProps('password')} invalid={hasError('password')} />
          <FormFeedback>{formik.errors.password}</FormFeedback>
        </FormGroup>

        <div className="text-end small mb-3">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        {message && <Alert color="danger" fade={false} className="py-2 small">{message}</Alert>}

        <Button type="submit" color="primary" block disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Log in'}
        </Button>
      </Form>

      <p className="text-center small mt-3 mb-0">
        New to VenueGo? <Link to="/">Create an account</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
