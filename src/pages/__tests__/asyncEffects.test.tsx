import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SchimbPage } from '../SchimbPage'
import { ZileLiberePage } from '../ZileLiberePage'

const services = vi.hoisted(() => ({
  getValute: vi.fn(),
  getValuteByData: vi.fn(),
  getIstoricCurs: vi.fn(),
  getZileLibere: vi.fn(),
  getZileLibereByLuna: vi.fn(),
  getPunti: vi.fn(),
}))

vi.mock('../../services/schimbApi', () => services)
vi.mock('../../services/zileLibereApi', () => services)

afterEach(() => vi.clearAllMocks())

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>(res => { resolve = res })
  return { promise, resolve }
}

describe('async effect state', () => {
  it('applies a currency trigger immediately and lets the next trigger reset a user edit', async () => {
    services.getValute.mockResolvedValue([
      { valuta: 'EUR', ultima_data: '2026-01-01', curs_unitar: 5 },
      { valuta: 'USD', ultima_data: '2026-01-01', curs_unitar: 4.5 },
      { valuta: 'GBP', ultima_data: '2026-01-01', curs_unitar: 6 },
    ])
    services.getIstoricCurs.mockResolvedValue([])
    const { container } = render(<SchimbPage />)
    await waitFor(() => expect(container.querySelectorAll('#rates-grid button').length).toBeGreaterThanOrEqual(3))
    container.querySelector<HTMLElement>('#convertor-card')!.scrollIntoView = vi.fn()

    fireEvent.click(container.querySelectorAll<HTMLButtonElement>('#rates-grid button')[1])
    const from = container.querySelector<HTMLSelectElement>('#convertor-from')!
    expect(from.value).toBe('USD')
    fireEvent.change(from, { target: { value: 'GBP' } })
    expect(from.value).toBe('GBP')

    fireEvent.click(container.querySelectorAll<HTMLButtonElement>('#rates-grid button')[0])
    expect(from.value).toBe('EUR')
  })

  it('derives chart loading from the selected period and cancels the previous request', async () => {
    const first = deferred<[]>()
    const second = deferred<[]>()
    services.getValute.mockResolvedValue([{ valuta: 'EUR', ultima_data: '2026-01-01', curs_unitar: 5 }])
    services.getIstoricCurs.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)

    const { container } = render(<SchimbPage />)
    await waitFor(() => expect(services.getIstoricCurs).toHaveBeenCalledOnce())
    const oldSignal = services.getIstoricCurs.mock.calls[0][3] as AbortSignal
    expect(container.querySelector('#rates-chart .animate-pulse')).toBeTruthy()

    fireEvent.click(container.querySelectorAll<HTMLButtonElement>('#rates-chart button')[1])
    await waitFor(() => expect(services.getIstoricCurs).toHaveBeenCalledTimes(2))
    expect(oldSignal.aborted).toBe(true)
    expect(container.querySelector('#rates-chart .animate-pulse')).toBeTruthy()

    second.resolve([])
    await waitFor(() => expect(container.querySelector('#rates-chart .animate-pulse')).toBeNull())
    first.resolve([])
  })

  it('keeps holiday loading visible on month changes and retries after an error', async () => {
    services.getZileLibere
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue([])
    services.getZileLibereByLuna.mockResolvedValue([])
    services.getPunti.mockResolvedValue([])

    const { container } = render(<ZileLiberePage />)
    const retryButton = await screen.findByRole('button', { name: 'Încearcă din nou' })
    expect(retryButton).toBeTruthy()

    fireEvent.click(retryButton)
    await waitFor(() => expect(services.getZileLibere).toHaveBeenCalledTimes(3))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Încearcă din nou' })).toBeNull())

    fireEvent.change(container.querySelector('#calendar-luna-select') as HTMLSelectElement, { target: { value: '2' } })
    await waitFor(() => expect(services.getZileLibereByLuna).toHaveBeenCalledWith(2, expect.any(AbortSignal)))
  })
})
