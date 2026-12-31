import { Component, useEffect, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'

interface CompanyMapProps {
  name: string
  address: string | null
  latitude: number
  longitude: number
}

type CompanyMapContentComponent = ComponentType<CompanyMapProps>

class CompanyMapErrorBoundary extends Component<{
  children: ReactNode
  onRetry: () => void
}, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-80 flex-col items-center justify-center gap-3 rounded-xl border border-gray-100 bg-white px-4 text-center text-sm text-gray-600" role="alert">
          <p>Harta companiei nu a putut fi afișată.</p>
          <button
            className="rounded-lg px-3 py-1.5 font-medium text-indigo-600 hover:bg-indigo-50"
            onClick={this.props.onRetry}
            type="button"
          >
            Încearcă din nou
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

function hasValidCoordinates(latitude: number, longitude: number) {
  return Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= -90
    && latitude <= 90
    && longitude >= -180
    && longitude <= 180
}

export function CompanyMap(props: CompanyMapProps) {
  const [MapContent, setMapContent] = useState<CompanyMapContentComponent | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [retry, setRetry] = useState(0)
  const coordinatesValid = hasValidCoordinates(props.latitude, props.longitude)

  useEffect(() => {
    if (!coordinatesValid) return

    let active = true

    void import('./CompanyMapContent')
      .then(module => {
        if (active) setMapContent(() => module.CompanyMapContent)
      })
      .catch(() => {
        if (active) {
          setMapContent(null)
          setLoadError(true)
        }
      })

    return () => {
      active = false
    }
  }, [coordinatesValid, retry])

  if (!coordinatesValid) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl border border-gray-100 bg-white px-4 text-center text-sm text-gray-600" role="alert">
        Coordonatele companiei nu permit afișarea hărții.
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex h-80 flex-col items-center justify-center gap-3 rounded-xl border border-gray-100 bg-white px-4 text-center text-sm text-gray-600" role="alert">
        <p>Harta companiei nu a putut fi încărcată.</p>
        <button
          className="rounded-lg px-3 py-1.5 font-medium text-indigo-600 hover:bg-indigo-50"
          onClick={() => {
            setLoadError(false)
            setRetry(value => value + 1)
          }}
          type="button"
        >
          Încearcă din nou
        </button>
      </div>
    )
  }

  if (!MapContent) {
    return (
      <div className="flex h-80 items-center justify-center rounded-xl border border-gray-100 bg-white text-sm text-gray-600" role="status">
        Se încarcă harta companiei…
      </div>
    )
  }

  return (
    <CompanyMapErrorBoundary key={retry} onRetry={() => setRetry(value => value + 1)}>
      <MapContent {...props} />
    </CompanyMapErrorBoundary>
  )
}
