import { useEffect } from 'react';
import { Form, FormGroup, Label, Input, FormFeedback, FormText, Button, Alert, Row, Col } from 'reactstrap';
import { useFormik } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import { RegisterValidation } from '../Validations/RegisterValidation';
import { registerUser, clearMessage } from '../Features/UserSlice';

// S-01 Register (A-M1F1): the first page of the website
function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, message } = useSelector((state) => state.users);

  // Removes an old error message when the page opens
  useEffect(() => {
    dispatch(clearMessage());
  }, [dispatch]);

  const formik = useFormik({
    initialValues: { role: 'customer', name: '', email: '', phone: '', password: '', confirmPassword: '' },
    validationSchema: RegisterValidation,
    onSubmit: async (values) => {
      const userData = {
        role: values.role,
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.replace(/\s/g, ''),
        password: values.password,
      };
      const result = await dispatch(registerUser(userData));
      if (registerUser.fulfilled.match(result)) {
        navigate('/login', { state: { registered: true } });
      }
    },
  });

  // Shows the error of a field after the user leaves it or presses the button
  const hasError = (field) => formik.touched[field] && Boolean(formik.errors[field]);

  return (
    <AuthLayout
      heading="Book rooms and halls across Oman"
      points={['Only verified venues', 'Check real-time availability', 'Book and pay online in minutes', 'Get confirmations by email and browser']}
    >
      <h2 className="card-title-lg">Create your account</h2>
      <p className="text-muted small mb-3">Fill in your details to get started.</p>

      <Form onSubmit={formik.handleSubmit} noValidate>
        <FormGroup tag="fieldset">
          <legend className="form-label fs-6">Register as</legend>
          <div className="role-choice">
            <FormGroup check className={`role-option ${formik.values.role === 'customer' ? 'active' : ''}`}>
              <Input id="roleCustomer" type="radio" name="role" value="customer" checked={formik.values.role === 'customer'} onChange={formik.handleChange} />
              <Label check for="roleCustomer">Customer</Label>
            </FormGroup>
            <FormGroup check className={`role-option ${formik.values.role === 'owner' ? 'active' : ''}`}>
              <Input id="roleOwner" type="radio" name="role" value="owner" checked={formik.values.role === 'owner'} onChange={formik.handleChange} />
              <Label check for="roleOwner">Venue Owner</Label>
            </FormGroup>
          </div>
        </FormGroup>

        <FormGroup>
          <Label for="name">Full name</Label>
          <Input id="name" name="name" placeholder="Enter your first and last name" {...formik.getFieldProps('name')} invalid={hasError('name')} />
          <FormFeedback>{formik.errors.name}</FormFeedback>
        </FormGroup>

        <FormGroup>
          <Label for="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="name@example.com" {...formik.getFieldProps('email')} invalid={hasError('email')} />
          <FormFeedback>{formik.errors.email}</FormFeedback>
        </FormGroup>

        <FormGroup>
          <Label for="phone">Phone number</Label>
          <Input id="email" name="email" type="email" placeholder="name@gmail.com" {...formik.getFieldProps('email')} invalid={hasError('email')} />
          <FormFeedback>{formik.errors.email}</FormFeedback>
          <FormText>Please use your real Gmail address. We will send you a welcome email.</FormText>
        </FormGroup>

        <Row>
          <Col sm="6">
            <FormGroup>
              <Label for="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="Min 8 characters" {...formik.getFieldProps('password')} invalid={hasError('password')} />
              <FormFeedback>{formik.errors.password}</FormFeedback>
            </FormGroup>
          </Col>
          <Col sm="6">
            <FormGroup>
              <Label for="confirmPassword">Confirm password</Label>
              <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Repeat password" {...formik.getFieldProps('confirmPassword')} invalid={hasError('confirmPassword')} />
              <FormFeedback>{formik.errors.confirmPassword}</FormFeedback>
            </FormGroup>
          </Col>
        </Row>
        <FormText className="d-block mt-n2 mb-3">
          At least 8 characters with a capital letter, a small letter, a number and a symbol (! @ # $). No spaces.
        </FormText>
        {message && <Alert color="danger" fade={false} className="py-2 small">{message}</Alert>}

        <Button type="submit" color="primary" block disabled={isLoading}>
          {isLoading ? 'Creating account...' : 'Create account'}
        </Button>
      </Form>

      <p className="text-center small mt-3 mb-0">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
