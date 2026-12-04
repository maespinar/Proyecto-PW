const BASE_URL = 'http://localhost:3005'
const TOKEN_KEY = 'practicalima_token'

export function guardarToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function obtenerToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function limpiarToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export async function apiFetch(endpoint, options = {}) {
  const { headers = {}, ...resto } = options
  const token = obtenerToken()

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...resto,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  if (!res.ok) {
    let mensaje = `Error HTTP ${res.status}`
    try {
      const cuerpo = await res.json()
      mensaje = cuerpo.error || mensaje
    } catch {
      // La respuesta no era JSON; se conserva el mensaje genérico.
    }
    throw new Error(mensaje)
  }

  if (res.status === 204) return null
  return res.json()
}
