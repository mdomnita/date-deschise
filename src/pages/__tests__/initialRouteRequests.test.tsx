import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConversieCAENPage } from '../ConversieCAENPage'
import { DateFinanciarePage } from '../DateFinanciarePage'
import { FirmePage } from '../FirmePage'

const services = vi.hoisted(() => ({
  getCAENv2ByCode: vi.fn(),
  getCAENv3Predecesori: vi.fn(),
  getCompanyFinancials: vi.fn(),
  searchCompanii: vi.fn(),
}))

vi.mock('../../services/caenApi', () => services)
vi.mock('../../services/firmeApi', () => ({
  getCompanyFinancials: services.getCompanyFinancials,
  searchCompanii: services.searchCompanii,
  autocompleteCompanii: vi.fn(),
  getCompanie: vi.fn(),
  getCompanieCaen: vi.fn(),
  getCompanyBilant: vi.fn(),
  getCompanyCoordinates: vi.fn(),
  getCompanyFinancialEvolution: vi.fn(),
  getCompanyFinancialIndicators: vi.fn(),
  getCompanyComparison: vi.fn(),
  getCompanyRepresentatives: vi.fn(),
}))

afterEach(() => vi.clearAllMocks())

describe('initial URL-driven requests', () => {
  it('loads the requested CAEN conversion and retains the requested version', async () => {
    services.getCAENv3Predecesori.mockResolvedValue({
      cod: '6201',
      denumire: 'Activități de realizare a softului',
      predecesori: [{ cod_v2: '6202', denumire_v2: 'Activități de consultanță IT', tip_corespondenta: 'NESCHIMBAT' }],
    })

    render(
      <MemoryRouter initialEntries={['/conversie-caen?cod=6201&versiune=v3']}>
        <ConversieCAENPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Activități de realizare a softului')).toBeTruthy()
    expect(services.getCAENv3Predecesori).toHaveBeenCalledWith('6201', expect.any(AbortSignal))
  })

  it('loads company financials from the initial CUI query and ends loading', async () => {
    services.getCompanyFinancials.mockResolvedValue({
      cui: 123,
      name: 'Exemplu SRL',
      fields: [],
      years: [],
      warning: null,
    })

    render(
      <MemoryRouter initialEntries={['/date-financiare?cui=123']}>
        <DateFinanciarePage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Exemplu SRL')).toBeTruthy()
    expect(services.getCompanyFinancials).toHaveBeenCalledWith('123', {
      anStart: new Date().getFullYear() - 4,
      anEnd: new Date().getFullYear(),
    }, expect.any(AbortSignal))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Caută' }).hasAttribute('disabled')).toBe(false))
  })

  it('runs the initial company search from URL parameters', async () => {
    services.searchCompanii.mockResolvedValue({
      total: 1,
      results: [{
        name: 'Exemplu SA',
        cui: 123,
        county: 'Cluj',
        locality: 'Cluj-Napoca',
        registration_number: null,
        similarity: 1,
      }],
    })

    render(
      <MemoryRouter initialEntries={['/firme?q=Exemplu']}>
        <FirmePage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Exemplu SA')).toBeTruthy()
    expect(services.searchCompanii).toHaveBeenCalledWith('Exemplu', 10, expect.any(AbortSignal))
  })
})
