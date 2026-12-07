import { apiFetch } from '../api'
import { obtenerSesionGuardada } from './sesionService'

function idActual() {
  const usuario = obtenerSesionGuardada()
  if (!usuario?.id) throw new Error('Sesión de estudiante no iniciada.')
  return usuario.id
}

export async function obtenerPerfil() {
  return apiFetch(`/api/estudiantes/${idActual()}/perfil`)
}

export async function actualizarDatosPersonales(datos) {
  return apiFetch(`/api/estudiantes/${idActual()}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  })
}

export async function agregarHabilidad({ nombre, nivel }) {
  return apiFetch(`/api/estudiantes/${idActual()}/habilidades`, {
    method: 'POST',
    body: JSON.stringify({ nombre: nombre.trim(), nivel }),
  })
}

export async function cambiarNivelHabilidad(id, nivel) {
  return apiFetch(`/api/estudiantes/${idActual()}/habilidades/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ nivel }),
  })
}

export async function eliminarHabilidad(id) {
  return apiFetch(`/api/estudiantes/${idActual()}/habilidades/${id}`, {
    method: 'DELETE',
  })
}

const limpiarExperiencia = (datos) => ({ ...datos, hasta: datos.actual ? null : datos.hasta })

export async function agregarExperiencia(datos) {
  return apiFetch(`/api/estudiantes/${idActual()}/experiencias`, {
    method: 'POST',
    body: JSON.stringify(limpiarExperiencia(datos)),
  })
}

export async function actualizarExperiencia(id, datos) {
  return apiFetch(`/api/estudiantes/${idActual()}/experiencias/${id}`, {
    method: 'PUT',
    body: JSON.stringify(limpiarExperiencia(datos)),
  })
}

export async function eliminarExperiencia(id) {
  return apiFetch(`/api/estudiantes/${idActual()}/experiencias/${id}`, {
    method: 'DELETE',
  })
}

export async function agregarEnlace({ tipo, url }) {
  return apiFetch(`/api/estudiantes/${idActual()}/enlaces`, {
    method: 'POST',
    body: JSON.stringify({ tipo, url: url.trim() }),
  })
}

export async function actualizarEnlace(id, { tipo, url }) {
  return apiFetch(`/api/estudiantes/${idActual()}/enlaces/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ tipo, url: url.trim() }),
  })
}

export async function eliminarEnlace(id) {
  return apiFetch(`/api/estudiantes/${idActual()}/enlaces/${id}`, {
    method: 'DELETE',
  })
}

export async function obtenerPerfilPublico(idEstudiante) {
  return apiFetch(`/api/estudiantes/${idEstudiante}/perfil-publico`)
}

export async function restablecerPerfil() {
  return obtenerPerfil()
}
