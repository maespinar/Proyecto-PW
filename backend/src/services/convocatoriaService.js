import * as repo from '../repositories/convocatoriaRepository.js'
import { convocatoriaDTO } from '../utils/serializers.js'
import { normalizarFecha } from '../utils/fechas.js'
import { noEncontrado, prohibido, solicitudInvalida } from '../utils/httpError.js'
import { nuevoId } from '../utils/ids.js'

const ESTADOS = ['borrador', 'publicada', 'cerrada']

function validar(datos, { parcial = false } = {}) {
  const errores = {}
  if (!parcial || datos.puesto !== undefined) {
    if (!String(datos.puesto || '').trim()) errores.puesto = 'Ingresa el título del puesto.'
  }
  if (!parcial || datos.descripcion !== undefined) {
    if (!String(datos.descripcion || '').trim()) errores.descripcion = 'Escribe una descripción.'
  }
  if (datos.subvencion !== undefined) {
    const subvencion = Number(datos.subvencion)
    if (!Number.isFinite(subvencion) || subvencion < 0) errores.subvencion = 'Indica una subvención válida.'
  }
  if (datos.vacantes !== undefined) {
    if (!Number.isInteger(Number(datos.vacantes)) || Number(datos.vacantes) < 1) errores.vacantes = 'Indica al menos una vacante.'
  }
  if (datos.fechaCierre !== undefined) {
    const cierre = normalizarFecha(datos.fechaCierre)
    if (!cierre) errores.fechaCierre = 'Indica una fecha de cierre válida.'
    else if (datos.fechaPublicacion && normalizarFecha(datos.fechaPublicacion) > cierre) {
      errores.fechaCierre = 'El cierre debe ser igual o posterior a la publicación.'
    }
  }
  if (datos.estado !== undefined && !ESTADOS.includes(datos.estado)) errores.estado = 'Estado inválido.'
  if (Object.keys(errores).length) throw solicitudInvalida('Datos de convocatoria inválidos.', errores)
}

function normalizarDatos(datos) {
  const cambios = {}
  const texto = ['puesto', 'descripcion', 'modalidad', 'jornada', 'distrito', 'beneficios', 'estado']
  const numeros = ['cicloMinimo', 'horasSemanales', 'duracionMeses', 'vacantes']
  const arreglos = ['funciones', 'carreras', 'habilidades']
  for (const campo of texto) {
    if (datos[campo] !== undefined) cambios[campo] = String(datos[campo]).trim()
  }
  for (const campo of numeros) {
    if (datos[campo] !== undefined) cambios[campo] = Number(datos[campo])
  }
  if (datos.subvencion !== undefined) cambios.subvencion = Number(datos.subvencion)
  for (const campo of arreglos) {
    if (datos[campo] !== undefined) cambios[campo] = Array.isArray(datos[campo]) ? datos[campo].map((item) => String(item).trim()).filter(Boolean) : []
  }
  if (datos.fechaPublicacion !== undefined) cambios.fechaPublicacion = normalizarFecha(datos.fechaPublicacion)
  if (datos.fechaCierre !== undefined) cambios.fechaCierre = normalizarFecha(datos.fechaCierre)
  return cambios
}

export async function listar({ estado, empresaId, q, carrera, modalidad, jornada, distrito, incluirBorradores = false } = {}) {
  const lista = await repo.listarConvocatorias({
    estado: estado || (incluirBorradores ? undefined : 'publicada'),
    empresaId,
    q,
    carrera,
    modalidad,
    jornada,
    distrito,
  })
  return lista.map(convocatoriaDTO)
}

export async function obtener(id) {
  const convocatoria = await repo.obtenerConvocatoria(id)
  if (!convocatoria) throw noEncontrado('Convocatoria no encontrada.')
  return convocatoriaDTO(convocatoria)
}

export async function crear(empresaId, datos) {
  validar(datos)
  const id = nuevoId('conv')
  const base = {
    id,
    empresaId,
    puesto: String(datos.puesto).trim(),
    descripcion: String(datos.descripcion).trim(),
    funciones: Array.isArray(datos.funciones) ? datos.funciones : [],
    carreras: Array.isArray(datos.carreras) ? datos.carreras : [],
    habilidades: Array.isArray(datos.habilidades) ? datos.habilidades : [],
    modalidad: datos.modalidad || 'Híbrido',
    jornada: datos.jornada || 'Medio tiempo',
    distrito: datos.distrito || '',
    subvencion: Number(datos.subvencion) || 0,
    vacantes: Number(datos.vacantes) || 1,
    estado: ESTADOS.includes(datos.estado) ? datos.estado : 'publicada',
    fechaPublicacion: normalizarFecha(datos.fechaPublicacion),
    fechaCierre: normalizarFecha(datos.fechaCierre),
  }
  await repo.crearConvocatoria(base)
  return obtener(id)
}

export async function actualizar(id, empresaId, datos) {
  const actual = await repo.obtenerConvocatoria(id)
  if (!actual) throw noEncontrado('Convocatoria no encontrada.')
  if (actual.empresaId !== empresaId) throw prohibido('La convocatoria pertenece a otra empresa.')
  validar(datos, { parcial: true })
  const cambios = normalizarDatos(datos)
  await repo.actualizarConvocatoria(id, cambios)
  return obtener(id)
}

export async function cambiarEstado(id, empresaId, estado) {
  if (!ESTADOS.includes(estado)) throw solicitudInvalida('Estado inválido.')
  return actualizar(id, empresaId, { estado })
}

export async function eliminar(id, empresaId) {
  const actual = await repo.obtenerConvocatoria(id)
  if (!actual) throw noEncontrado('Convocatoria no encontrada.')
  if (actual.empresaId !== empresaId) throw prohibido('La convocatoria pertenece a otra empresa.')
  if (actual.postulaciones?.length) throw solicitudInvalida('No se puede eliminar una convocatoria con postulaciones.')
  await repo.eliminarConvocatoria(id)
  return { ok: true }
}
