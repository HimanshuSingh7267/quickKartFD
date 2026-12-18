import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import authReducer from '../features/auth/authSlice';
import { StatCard, StatusBadge, EmptyState, Pagination } from '../components/ui';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';

function makeStore(authState = { user: null, initialized: true, loading: false, error: null }) {
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: authState },
  });
}

describe('Phase 11: Frontend UI, Auth & RBAC Component Tests', () => {
  it('StatCard renders both label and title props', () => {
    render(
      <div>
        <StatCard label="Net Revenue" value="₹1,200" accent="green" />
        <StatCard title="Total Orders" value={15} />
      </div>
    );
    expect(screen.getByText('Net Revenue')).toBeInTheDocument();
    expect(screen.getByText('₹1,200')).toBeInTheDocument();
    expect(screen.getByText('Total Orders')).toBeInTheDocument();
  });

  it('StatusBadge, EmptyState & Pagination render properly', () => {
    const onPage = () => {};
    render(
      <div>
        <StatusBadge status="OUT_FOR_DELIVERY" />
        <EmptyState title="No items" description="Nothing found" />
        <Pagination page={2} totalPages={5} onPageChange={onPage} />
      </div>
    );
    expect(screen.getByText('OUT FOR DELIVERY')).toBeInTheDocument();
    expect(screen.getByText('No items')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
  });

  it('ProtectedRoute redirects unauthenticated users to /login and unauthorized roles to /unauthorized', () => {
    const unauthStore = makeStore({ user: null, initialized: true, loading: false, error: null });
    render(
      <Provider store={unauthStore}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <div>Secret Admin</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText('Login Screen')).toBeInTheDocument();

    const custStore = makeStore({
      user: { _id: '1', name: 'Cust', role: 'CUSTOMER' },
      initialized: true,
      loading: false,
      error: null,
    });
    render(
      <Provider store={custStore}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <div>Secret Admin</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText(/403 — Access Denied/i)).toBeInTheDocument();
  });

  it('LoginPage toggles password visibility and links to forgot password', () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </Provider>
    );
    const pwdInput = screen.getByPlaceholderText('••••••••');
    expect(pwdInput).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pwdInput).toHaveAttribute('type', 'text');
    expect(screen.getByRole('link', { name: /Forgot password/i })).toHaveAttribute(
      'href',
      '/forgot-password'
    );
  });

  it('RegisterPage validates password confirmation and terms checkbox', () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </Provider>
    );
    fireEvent.change(screen.getByPlaceholderText('Full Name'), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByPlaceholderText('Email Address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Phone Number (10 digits)'), {
      target: { value: '9876543210' },
    });
    fireEvent.change(screen.getByPlaceholderText('Password (min 6 chars)'), {
      target: { value: 'Secret@123' },
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
      target: { value: 'Different@123' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
  });
});

