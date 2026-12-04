import * as repo from '../repositories/perfilRepository.js'
import { perfilDTO } from '../utils/serializers.js'
import { HttpError, noEncontrado, solicitudInvalida } from '../utils/httpError.js'
import { nuevoId } from '../utils/ids.js'

const NIVELES = ['Básico', 'Intermedio', 'Avanzado']
const TIPOS_ENLACE = ['Portafolio', 'Repositorio', 'LinkedIn', 'Otro']
const MAX_HABILIDADES = 20
const MAX_ENLACES = 5
const MAX_RESUMEN = 600
const MAX_DESCRIPCION = 400

const normalizar = (texto) => (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

// Acepta "marianaquispe.dev" y rechaza esquemas peligrosos como javascript:.
function normalizarEnlace(texto) {
  const limpio = String(texto || '').trim()
  if (!limpio || /\s/.test(limpio)) return null
  const conEsquema = /^[a-z][a-z0-9+.-]*:/i.test(limpio) ? limpio : `https://${limpio}`
  try {
    const url = new URL(conEsquema)
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.')) return null
    return url.href
  } catch {
    return null
  }
}

async function perfilObligatorio(id) {
  const perfil = await repo.obtenerPerfil(id)
  if (!perfil) throw noEncontrado('Perfil de estudiante no encontrado.')
  return perfil
}

export async function obtenerPerfil(id) {
  return perfilDTO(await perfilObligatorio(id))
}

export async function actualizarDatosPersonales(id, datos) {
  const perfil = await perfilObligatorio(id)
  const permitidos = ['nombres', 'apellidos', 'telefono', 'distrito', 'carrera', 'ciclo', 'resumen', 'foto']
  const cambios = {}
  for (const campo of permitidos) {
    if (datos[campo] !== undefined) cambios[campo] = typeof datos[campo] === 'string' ? datos[campo].trim() : datos[campo]
  }
  if (!cambios.nombres && datos.nombres !== undefined) throw solicitudInvalida('Ingresa tus nombres.')
  if (!cambios.apellidos && datos.apellidos !== undefined) throw solicitudInvalida('Ingresa tus apellidos.')
  if (cambios.resumen && cambios.resumen.length > MAX_RESUMEN) throw solicitudInvalida(`El resumen no puede superar los ${MAX_RESUMEN} caracteres.`)
  if (cambios.telefono && !/^9\d{8}$/.test(cambios.telefono.replace(/\s/g, ''))) throw solicitudInvalida('Ingresa un celular de 9 dígitos que empiece con 9.')
  await repo.actualizarPerfil(perfil.id, cambios)
  return obtenerPerfil(id)
}

export async function agregarHabilidad(id, { nombre, nivel }) {
  const perfil = await perfilObligatorio(id)
  const limpio = (nombre || '').trim()
  if (limpio.length < 2 || limpio.length > 40) throw solicitudInvalida('La habilidad debe tener entre 2 y 40 caracteres.')
  if (!NIVELES.includes(nivel)) throw solicitudInvalida('Nivel de habilidad inválido.')
  if (perfil.habilidades.length >= MAX_HABILIDADES) throw solicitudInvalida('Alcanzaste el límite de habilidades.')
  if (perfil.habilidades.some((item) => normalizar(item.nombre) === normalizar(limpio))) {
    throw new HttpError(409, 'Ya registraste esta habilidad.')
  }
  return perfilDTO(await repo.agregarHabilidad({ id: nuevoId('hab'), estudianteId: id, nombre: limpio, nivel }))
}

export async function cambiarNivelHabilidad(id, habilidadId, nivel) {
  await perfilObligatorio(id)
  if (!NIVELES.includes(nivel)) throw solicitudInvalida('Nivel de habilidad inválido.')
  return perfilDTO(await repo.cambiarNivelHabilidad(id, habilidadId, nivel))
}

export async function eliminarHabilidad(id, habilidadId) {
  await perfilObligatorio(id)
  return perfilDTO(await repo.eliminarHabilidad(id, habilidadId))
}

export async function agregarExperiencia(id, datos) {
  await perfilObligatorio(id)
  const cargo = (datos.cargo || '').trim()
  const organizacion = (datos.organizacion || '').trim()
  if (!cargo || !organizacion) throw solicitudInvalida('Completa el cargo y la organización.')
  if (!/^\d{4}-\d{2}$/.test(datos.desde || '')) throw solicitudInvalida('Indica el mes de inicio en formato AAAA-MM.')
  if (!datos.actual && datos.hasta && !/^\d{4}-\d{2}$/.test(datos.hasta)) throw solicitudInvalida('Indica el mes de fin en formato AAAA-MM.')
  if ((datos.descripcion || '').length > MAX_DESCRIPCION) throw solicitudInvalida(`La descripción no puede superar los ${MAX_DESCRIPCION} caracteres.`)
  return perfilDTO(await repo.agregarExperiencia({
    id: nuevoId('exp'),
    estudianteId: id,
    cargo,
    organizacion,
    desde: datos.desde,
    hasta: datos.actual ? null : datos.hasta || null,
    actual: Boolean(datos.actual),
    descripcion: (datos.descripcion || '').trim(),
  }))
}

export async function actualizarExperiencia(id, experienciaId, datos) {
  await perfilObligatorio(id)
  const cambios = {}
  for (const campo of ['cargo', 'organizacion', 'desde', 'hasta', 'descripcion']) {
    if (datos[campo] !== undefined) cambios[campo] = typeof datos[campo] === 'string' ? datos[campo].trim() : datos[campo]
  }
  if (datos.actual !== undefined) {
    cambios.actual = Boolean(datos.actual)
    if (cambios.actual) cambios.hasta = null
  }
  if ((cambios.descripcion || '').length > MAX_DESCRIPCION) throw solicitudInvalida(`La descripción no puede superar los ${MAX_DESCRIPCION} caracteres.`)
  return perfilDTO(await repo.actualizarExperiencia(id, experienciaId, cambios))
}

export async function eliminarExperiencia(id, experienciaId) {
  await perfilObligatorio(id)
  return perfilDTO(await repo.eliminarExperiencia(id, experienciaId))
}

export async function agregarEnlace(id, { tipo, url }) {
  const perfil = await perfilObligatorio(id)
  if (perfil.enlaces.length >= MAX_ENLACES) throw solicitudInvalida('Alcanzaste el límite de enlaces.')
  if (!TIPOS_ENLACE.includes(tipo)) throw solicitudInvalida('Tipo de enlace inválido.')
  const direccion = normalizarEnlace(url)
  if (!direccion) throw solicitudInvalida('Ingresa una dirección web válida.')
  return perfilDTO(await repo.agregarEnlace({ id: nuevoId('enl'), estudianteId: id, tipo, url: direccion }))
}

export async function actualizarEnlace(id, enlaceId, { tipo, url }) {
  await perfilObligatorio(id)
  if (!TIPOS_ENLACE.includes(tipo)) throw solicitudInvalida('Tipo de enlace inválido.')
  const direccion = normalizarEnlace(url)
  if (!direccion) throw solicitudInvalida('Ingresa una dirección web válida.')
  return perfilDTO(await repo.actualizarEnlace(id, enlaceId, { tipo, url: direccion }))
}

export async function eliminarEnlace(id, enlaceId) {
  await perfilObligatorio(id)
  return perfilDTO(await repo.eliminarEnlace(id, enlaceId))
}
