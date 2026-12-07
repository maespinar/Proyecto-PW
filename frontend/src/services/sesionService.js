import { apiFetch, guardarToken, obtenerToken, limpiarToken } from '../api'

const MAXIMO_INTENTOS = 5
const DURACION_BLOQUEO = 30_000
const CLAVE_SESION = 'practicalima.sesion'
let intentosFallidos = 0
let bloqueoHasta = 0

export function obtenerSesionGuardada() {
  if (!obtenerToken()) return null
  for (const tipo of ['sessionStorage', 'localStorage']) {
    try {
      const texto = window[tipo].getItem(CLAVE_SESION)
      if (texto) return JSON.parse(texto)
    } catch {
      // Un almacenamiento inaccesible no impide consultar el otro.
    }
  }
  return null
}

export async function verificarSesionActual() {
  if (!obtenerToken()) return null
  try {
    const { usuario } = await apiFetch('/api/auth/me')
    const almacenamiento = window.localStorage.getItem(CLAVE_SESION)
      ? window.localStorage
      : window.sessionStorage
    almacenamiento.setItem(CLAVE_SESION, JSON.stringify(usuario))
    return usuario
  } catch {
    cerrarSesionGuardada()
    return null
  }
}

export function cerrarSesionGuardada() {
  let fallo = false
  try {
    limpiarToken()
  } catch {
    fallo = true
  }
  for (const tipo of ['sessionStorage', 'localStorage']) {
    try {
      window[tipo].removeItem(CLAVE_SESION)
    } catch {
      fallo = true
    }
  }
  if (fallo) throw new Error('No se pudo eliminar la sesión.')
}

export async function cerrarSesionRemota() {
  if (obtenerToken()) {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // Si el token ya expiró o no hay red, igual limpiamos la sesión local.
    }
  }
  cerrarSesionGuardada()
}

export function guardarSesion(datos, recordar) {
  if (!datos?.token || !datos?.usuario) throw new Error('Datos de sesión inválidos.')
  cerrarSesionGuardada()
  guardarToken(datos.token)
  const almacenamiento = recordar ? window.localStorage : window.sessionStorage
  almacenamiento.setItem(CLAVE_SESION, JSON.stringify(datos.usuario))
  return datos.usuario
}

export function suscribirCambiosSesion(onCambio) {
  function sincronizar(evento) {
    if (evento.key === CLAVE_SESION || evento.key === 'practicalima_token' || evento.key === null) {
      onCambio(obtenerSesionGuardada())
    }
  }
  window.addEventListener('storage', sincronizar)
  return () => window.removeEventListener('storage', sincronizar)
}

export function obtenerEstadoAcceso() {
  if (bloqueoHasta && Date.now() >= bloqueoHasta) {
    intentosFallidos = 0
    bloqueoHasta = 0
  }

  return { intentosRestantes: MAXIMO_INTENTOS - intentosFallidos, bloqueoHasta }
}

export async function iniciarSesion({ correo, clave }, signal) {
  const estado = obtenerEstadoAcceso()
  if (estado.bloqueoHasta) return { acceso: false, ...estado }

  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo: correo.trim(), clave }),
      signal,
    })

    intentosFallidos = 0
    bloqueoHasta = 0
    return { acceso: true, token: data.token, usuario: data.usuario, ...obtenerEstadoAcceso() }
  } catch (error) {
    if (error.name === 'AbortError') throw error

    if (error.message.includes('incorrectos') || error.message.includes('HTTP 401')) {
      intentosFallidos += 1
      if (intentosFallidos >= MAXIMO_INTENTOS) bloqueoHasta = Date.now() + DURACION_BLOQUEO
      return { acceso: false, ...obtenerEstadoAcceso() }
    }

    throw error
  }
}
