import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../frontend/src/context/AuthContext'
import AuthForm from '../frontend/src/components/auth/AuthForm'

function renderForm(isRegister = false) {
  render(
    <MemoryRouter>
      <AuthProvider>
        <AuthForm isRegister={isRegister} />
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Auth form validation', () => {
  test('shows required-field errors when Sign In is submitted empty', async () => {
    renderForm()

    await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))

    expect(screen.getByText('Enter your email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
  })

  test('rejects a badly formatted email and a short password', async () => {
    renderForm()

    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.type(screen.getByLabelText('Password'), 'short')
    await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  test('on Sign Up, requires matching passwords and accepted terms', async () => {
    renderForm(true)

    await userEvent.type(screen.getByLabelText('Full name'), 'Test User')
    await userEvent.type(screen.getByLabelText('Email'), 'test@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'different123')
    await userEvent.click(screen.getByRole('button', { name: 'Sign Up' }))

    expect(screen.getByText('Passwords must match.')).toBeInTheDocument()
    expect(screen.getByText('Accept the terms to create an account.')).toBeInTheDocument()
    expect(screen.queryByText('Enter your name.')).not.toBeInTheDocument()
  })
})
