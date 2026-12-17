import { render, screen } from '@testing-library/react'
import Button from '../frontend/src/components/ui/Button'

test('renders a button with its label', () => {
  render(<Button>Save</Button>)
  expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
})