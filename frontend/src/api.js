const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export async function apiRequest(path, options = {}) {
  const headers = { ...options.headers }
  let body = options.body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body,
    credentials: 'include',
  })
  if (response.status === 204) return null

  let result
  try {
    result = await response.json()
  } catch {
    result = {}
  }
  if (!response.ok) throw new Error(result.message || 'The request could not be completed.')
  return result
}
