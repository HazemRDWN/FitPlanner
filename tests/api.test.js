import { vi, beforeEach } from 'vitest'
import { request } from '../frontend/src/services/api'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
})

test('returns the data when the server answers OK', async () => {
  const exercises = [{ id: 1, name: 'Bench Press' }]
  fetch.mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve(exercises) })

  const result = await request('/exercises')

  expect(result).toEqual(exercises)
})

test('throws a "not found" error with status 404 when the server answers 404', async () => {
    fetch.mockResolvedValue({ ok: false, status: 404 })
    
    await expect(request('/exercises/999')).rejects.toThrow("We couldn't find")
    await expect(request('/exercises/999')).rejects.toMatchObject({ status: 404 })
})

test("throws a can't reach server error when the request fails", async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(request('/exercises/999')).rejects.toThrow("Can't reach server")
})