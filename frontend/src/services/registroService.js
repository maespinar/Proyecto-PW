import { apiFetch } from '../api'
import { validarRegistroEstudiante } from '../utils/validarRegistroEstudiante.js'
import { validarRegistroEmpresa } from '../utils/validarRegistroEmpresa.js'

export async function registrarEstudiante(datos, signal) {
  if (Object.keys(validarRegistroEstudiante(datos)).length) throw new Error('Datos de registro inválidos')
  const resultado = await apiFetch('/api/auth/registro/estudiante', {
    method: 'POST',
    body: JSON.stringify(datos),
    signal,
  })
  return { correo: resultado.usuario?.correo || datos.correo.trim().toLowerCase(), ...resultado }
}

export async function registrarEmpresa(datos, signal) {
  if (Object.keys(validarRegistroEmpresa(datos)).length) throw new Error('Datos de registro inválidos')
  const resultado = await apiFetch('/api/auth/registro/empresa', {
    method: 'POST',
    body: JSON.stringify(datos),
    signal,
  })
  return {
    razonSocial: resultado.usuario?.razonSocial || datos.razonSocial.trim(),
    correo: resultado.usuario?.correo || datos.correo.trim().toLowerCase(),
    ...resultado,
  }
}

export async function reenviarVerificacion(correo, signal) {
  if (!correo) throw new Error('Falta el correo de verificación')
  await apiFetch('/api/auth/recuperacion', {
    method: 'POST',
    body: JSON.stringify({ correo }),
    signal,
  })
  return { correo }
}
