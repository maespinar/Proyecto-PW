import { apiFetch } from '../api'
import { validarCorreoRecuperacion, validarNuevaClave } from '../utils/validarRecuperacion.js'

export async function solicitarRecuperacion(correo, signal) {
  if (validarCorreoRecuperacion(correo)) throw new Error('Correo inválido')
  await apiFetch('/api/auth/recuperacion', {
    method: 'POST',
    body: JSON.stringify({ correo: correo.trim() }),
    signal,
  })
}

export async function guardarNuevaClave(datos, signal) {
  if (Object.keys(validarNuevaClave(datos)).length) throw new Error('Contraseña inválida')
  signal?.throwIfAborted()
}
