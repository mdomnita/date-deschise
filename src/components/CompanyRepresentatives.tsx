import { useEffect, useState } from 'react'
import { getCompanyRepresentatives } from '../services/firmeApi'
import type { CompanyRepresentative } from '../types/firme'

interface CompanyRepresentativesProps {
  cui: number
  initialRepresentatives?: CompanyRepresentative[]
  headingLevel?: 'h2' | 'h3'
}

export function CompanyRepresentatives({
  cui,
  initialRepresentatives,
  headingLevel: Heading = 'h2',
}: CompanyRepresentativesProps) {
  const [representatives, setRepresentatives] = useState(initialRepresentatives ?? [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadRepresentatives() {
      try {
        const data = await getCompanyRepresentatives(cui, controller.signal)
        if (!controller.signal.aborted) setRepresentatives(data.representatives)
      } catch {
        // Keep representatives embedded in the company response as a fallback.
      }
    }

    void loadRepresentatives()
    return () => controller.abort()
  }, [cui, initialRepresentatives])

  if (representatives.length === 0) return null

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <Heading className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
        Reprezentanți legali
      </Heading>
      <ul className="divide-y divide-gray-100">
        {representatives.map((representative, index) => (
          <li key={`${representative.name}-${representative.role ?? ''}-${index}`} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <span className="text-sm font-medium text-gray-900">{representative.name}</span>
            {representative.role && (
              <span className="text-sm text-gray-500">{representative.role}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
