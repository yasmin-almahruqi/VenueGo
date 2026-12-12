// Tests for the Register page (S-01), written in the same way as the Login example from the course
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Register from '../Register';
import UserReducer from '../../Features/UserSlice';
import api from '../../api';

// The server is replaced by a fake one, so the tests do not need the back end
jest.mock('../../api', () => ({
  __esModule: true,
  default: { post: jest.fn(), get: jest.fn() },
  getError: (err) => err?.response?.data?.message || 'Could not reach the server.',
}));

function renderRegister() {
  const store = configureStore({ reducer: { users: UserReducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/login" element={<h1>Login page</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

function fillForm(values) {
  const fields = {
    'Full name': values.name,
    Email: values.email,
    'Phone number': values.phone,
    Password: values.password,
    'Confirm password': values.confirmPassword,
  };
  Object.entries(fields).forEach(([label, value]) => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  });
}

const goodData = { name: 'Yasmin', email: 'yasmin@example.com', phone: '9123 4567', password: 'venuego2026', confirmPassword: 'venuego2026' };

describe('Register page', () => {
  beforeEach(() => api.post.mockReset());

  test('shows all the register fields', () => {
    renderRegister();
    expect(screen.getByLabelText('Full name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Phone number')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText('Customer')).toBeChecked();
    expect(screen.getByLabelText('Venue Owner')).not.toBeChecked();
  });

  test('allows typing in the fields and choosing Venue Owner', async () => {
    renderRegister();
    fillForm(goodData);
    fireEvent.click(screen.getByLabelText('Venue Owner'));
    await waitFor(() => expect(screen.getByLabelText('Full name').value).toBe('Yasmin'));
    expect(screen.getByLabelText('Email').value).toBe('yasmin@example.com');
    expect(screen.getByLabelText('Venue Owner')).toBeChecked();
  });

  test('shows error messages when the form is empty', async () => {
    renderRegister();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Please enter your full name.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your phone number.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a password.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  test('shows an error for a wrong email and a short password', async () => {
    renderRegister();
    fillForm({ ...goodData, email: 'yasmin@', password: '1234', confirmPassword: '1234' });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('The password must be at least 8 characters.')).toBeInTheDocument();
  });

  test('sends the data to the server and opens the login page', async () => {
    api.post.mockResolvedValue({ data: { message: 'Account created.' } });
    renderRegister();
    fireEvent.click(screen.getByLabelText('Venue Owner'));
    fillForm(goodData);
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Login page')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      role: 'owner',
      name: 'Yasmin',
      email: 'yasmin@example.com',
      phone: '91234567',
      password: 'venuego2026',
    });
  });

  test('shows the server message when the email is already registered', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'This email is already registered.' } } });
    renderRegister();
    fillForm(goodData);
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('This email is already registered.')).toBeInTheDocument();
  });

  test('matches the UI snapshot', () => {
    const { container } = renderRegister();
    expect(container).toMatchSnapshot();
  });
});
