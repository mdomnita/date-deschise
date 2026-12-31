export class ApiRequestError extends Error {
  readonly code: 'HTTP_ERROR' | 'NETWORK_ERROR' | 'INVALID_RESPONSE' | 'CONFIGURATION_ERROR'
  readonly status: number | null

  constructor(
    message: string,
    code: ApiRequestError['code'],
    status: number | null = null,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'ApiRequestError'
    this.code = code
    this.status = status
  }
}

export function isAbortError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
}

export async function requestJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, { signal })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiRequestError('Network request failed', 'NETWORK_ERROR', null, { cause: error })
  }

  if (!response.ok) {
    throw new ApiRequestError(`HTTP ${response.status}`, 'HTTP_ERROR', response.status)
  }

  try {
    return await response.json() as T
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiRequestError(
      `Invalid JSON response (HTTP ${response.status})`,
      'INVALID_RESPONSE',
      response.status,
      { cause: error },
    )
  }
}

export function apiRequest<T>(path: string, signal?: AbortSignal): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL
  if (!baseUrl) {
    return Promise.reject(new ApiRequestError('API base URL is not configured', 'CONFIGURATION_ERROR'))
  }
  return requestJson(`${baseUrl.replace(/\/$/, '')}${path}`, signal)
}
