import { render, screen } from '@testing-library/react'
import TextField from '../frontend/src/components/ui/TextField'

describe('TextField conditional rendering', () => {
  test('shows no error and marks the input valid when there is no error', () => {
    render(<TextField label="Sets" />)

    const input = screen.getByLabelText('Sets')
    expect(input).toHaveAttribute('aria-invalid', 'false')
    expect(input).not.toHaveAttribute('aria-describedby')
    expect(screen.queryByText('Required')).not.toBeInTheDocument()
  })

  test('shows the error message and links it to the input when there is an error', () => {
    render(<TextField label="Sets" error="Required" />)

    const input = screen.getByLabelText('Sets')
    const message = screen.getByText('Required')

    expect(message).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', message.id)
  })
})
