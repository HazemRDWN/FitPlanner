import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import Pagination from '../frontend/src/components/ui/Pagination'

// Pagination renders a mobile and a desktop row of buttons; CSS doesn't hide
// either one in tests, so we always take the first match with getAllBy…[0].

describe('Pagination interactions', () => {
  test('calls onPageChange with the next page when Next is clicked', async () => {
    const onPageChange = vi.fn()
    render(<Pagination currentPage={1} totalPages={3} onPageChange={onPageChange} />)

    await userEvent.click(screen.getAllByRole('button', { name: 'Next page' })[0])

    expect(onPageChange).toHaveBeenCalledTimes(1)
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  test('disables Previous on the first page and Next on the last page', () => {
    const { rerender } = render(<Pagination currentPage={1} totalPages={3} onPageChange={() => {}} />)
    expect(screen.getAllByRole('button', { name: 'Previous page' })[0]).toBeDisabled()

    rerender(<Pagination currentPage={3} totalPages={3} onPageChange={() => {}} />)
    expect(screen.getAllByRole('button', { name: 'Next page' })[0]).toBeDisabled()
  })

  test('jumps straight to a page when its number is clicked', async () => {
    const onPageChange = vi.fn()
    render(<Pagination currentPage={1} totalPages={3} onPageChange={onPageChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))

    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  test('renders nothing when there is only one page', () => {
    const { container } = render(<Pagination currentPage={1} totalPages={1} onPageChange={() => {}} />)

    expect(container).toBeEmptyDOMElement()
  })
})
