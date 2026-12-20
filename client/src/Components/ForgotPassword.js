import { useState } from 'react';
import { Form, FormGroup, Label, Input, FormFeedback, FormText, Button, Alert } from 'reactstrap';
import { useFormik } from 'formik';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import AuthLayout from './AuthLayout';
import { ResetValidation } from '../Validations/ResetValidation';
import { sendResetCode, resetPassword } from '../Features/UserSlice';

// S-17 Forgot password (A-M1F7): the user gets a 6-digit code by email and chooses a new password
function ForgotPassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const formik = useFormik({
    initialValues: { email: '', code: '', password: '', confirmPassword: '' },
    validationSchema: ResetValidation,
    onSubmit: async (values) => {
      setError('');
      const result = await dispatch(
        resetPassword({ email: values.email.trim(), code: values.code, password: values.password })
      );
      if (resetPassword.fulfilled.match(result)) {
        navigate('/login', { state: { passwordReset: true } });
      } else {
        setError(result.payload);
      }
    },
  });

  const hasError = (field) => formik.touched[field] && Boolean(formik.errors[field]);

  // "Send code" and "Resend code" do the same thing
  const handleSendCode = async () => {
    setInfo('');
    setError('');
    // Only the email is needed to send the code
    try {
      await ResetValidation.validateAt('email', formik.values);
    } catch (err) {
      formik.setFieldTouched('email', true, false);
      formik.setFieldError('email', err.message);
      return;
    }

    setSending(true);
    const result = await dispatch(sendResetCode(formik.values.email.trim()));
    setSending(false);
    if (sendResetCode.fulfilled.match(result)) {
      setInfo(result.payload);
    } else {
      setError(result.payload);
    }
  };

  return (
    <AuthLayout heading="Welcome back to VenueGo" points={['Find verified venues near you', 'Admins go straight to the dashboard']}>
      <h2 className="card-title-lg">Reset your password</h2>
      <p className="text-muted small mb-3">Enter your email, the 6-digit code we send you and a new password.</p>

      <Form onSubmit={formik.handleSubmit} noValidate>
        <FormGroup>
          <Label for="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="name@example.com" {...formik.getFieldProps('email')} invalid={hasError('email')} />
          <FormFeedback>{formik.errors.email}</FormFeedback>
        </FormGroup>

        <Button type="button" color="primary" outline className="mb-3" onClick={handleSendCode} disabled={sending}>
          {sending ? 'Sending...' : 'Send code'}
        </Button>

        {/* After the code is sent: green message and help if the email does not arrive */}
        {info && (
          <>
            <div className="notice-success" role="status">
              <FaCheckCircle className="notice-icon" />
              <span>Please check your email inbox for a 6-digit code to complete the reset.</span>
            </div>
            <div className="reset-help">
              <h3>Didn't receive the email?</h3>
              <p>Try the following:</p>
              <ul>
                <li>Check your spam or junk folder.</li>
                <li>Confirm you entered your email correctly without typos.</li>
              </ul>
            </div>
          </>
        )}

        <FormGroup>
          <Label for="code">Verification code</Label>
          <Input id="code" name="code" inputMode="numeric" maxLength={6} placeholder="6-digit code" {...formik.getFieldProps('code')} invalid={hasError('code')} />
          <FormFeedback>{formik.errors.code}</FormFeedback>
          <FormText>
            The code expires in 10 minutes.{' '}
            <Button color="link" size="sm" className="p-0 align-baseline" onClick={handleSendCode} disabled={sending}>
              Resend code
            </Button>
          </FormText>
        </FormGroup>

        <FormGroup>
          <Label for="password">New password</Label>
          <Input id="password" name="password" type="password" placeholder="Min 8 characters" {...formik.getFieldProps('password')} invalid={hasError('password')} />
          <FormFeedback>{formik.errors.password}</FormFeedback>
          <FormText>At least 8 characters with a capital letter, a small letter, a number and a symbol (! @ # $). No spaces.</FormText>
        </FormGroup>

        <FormGroup>
          <Label for="confirmPassword">Confirm new password</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Repeat the new password" {...formik.getFieldProps('confirmPassword')} invalid={hasError('confirmPassword')} />
          <FormFeedback>{formik.errors.confirmPassword}</FormFeedback>
        </FormGroup>

        {error && <Alert color="danger" fade={false} className="py-2 small">{error}</Alert>}

        <Button type="submit" color="primary" block disabled={formik.isSubmitting}>
          {formik.isSubmitting ? 'Saving...' : 'Reset password'}
        </Button>
      </Form>

      <p className="text-center small mt-3 mb-0">
        Remembered your password? <Link to="/login">Back to log in</Link>
      </p>
    </AuthLayout>
  );
}

export default ForgotPassword;