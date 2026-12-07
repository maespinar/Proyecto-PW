import { apiFetch } from '../api'
import { validarCambioContrasena } from '../utils/validarCambioContrasena'

export async function cambiarContrasena(_correo, datos, signal) {
  if (Object.keys(validarCambioContrasena(datos)).length) throw new Error('Datos inválidos')
  signal?.throwIfAborted()

  try {
    await apiFetch('/api/auth/password', {
      method: 'PUT',
      body: JSON.stringify({
        claveActual: datos.claveActual,
        clave: datos.clave,
      }),
      signal,
    })
    return { claveActualValida: true }
  } catch (error) {
    if (error.name === 'AbortError') throw error
    if (error.message.includes('actual') || error.message.includes('HTTP 403')) {
      return { claveActualValida: false }
    }
    throw error
  }
}
