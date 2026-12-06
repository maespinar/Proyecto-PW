// Capa de acceso a datos de HU-2.
// Entrega 1: los datos viven en el front (JSON semilla + localStorage para que
// los cambios sobrevivan a recargar la página).
// Entrega 2: solo cambia el interior de estas funciones por llamadas a la API;
// los componentes no se tocan.
import { apiFetch } from '../api'
import { MAX_ENLACES } from '../utils/enlaces'
import { MAX_HABILIDADES, NIVELES, normalizar } from '../utils/habilidades'

const CLAVE = 'hu2_perfil'

const PERFIL_VACIO = { id: '', nombre: '', correo: '', carrera: '', ciclo: '', distrito: '', telefono: '', resumen: '', habilidades: [], experiencias: [], enlaces: [] }
function leer() {
  try {
    const guardado = localStorage.getItem(CLAVE)
    if (guardado) return JSON.parse(guardado)
  } catch {
    // si el almacenamiento falla, se usa el perfil vacío
  }
  return structuredClone(PERFIL_VACIO)
}

let perfil = leer()

function persistir() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(perfil))
  } catch {
    // almacenamiento lleno o bloqueado: los datos siguen en memoria
  }
}

const espera = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms))

export async function obtenerPerfil() {
  await espera()
  return structuredClone(perfil)
}

export async function actualizarDatosPersonales(datos) {
  await espera()
  perfil = { ...perfil, ...datos }
  persistir()
  return structuredClone(perfil)
}

export async function agregarHabilidad({ nombre, nivel }) {
  await espera()
  const limpio = nombre.trim()
  if (!NIVELES.includes(nivel)) throw new Error('NIVEL_INVALIDO')
  if (perfil.habilidades.length >= MAX_HABILIDADES) throw new Error('LIMITE')
  if (perfil.habilidades.some((h) => normalizar(h.nombre) === normalizar(limpio))) throw new Error('DUPLICADA')
  const nueva = { id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, nombre: limpio, nivel }
  perfil = { ...perfil, habilidades: [...perfil.habilidades, nueva] }
  persistir()
  return structuredClone(perfil)
}

export async function cambiarNivelHabilidad(id, nivel) {
  await espera()
  if (!NIVELES.includes(nivel)) throw new Error('NIVEL_INVALIDO')
  perfil = { ...perfil, habilidades: perfil.habilidades.map((h) => (h.id === id ? { ...h, nivel } : h)) }
  persistir()
  return structuredClone(perfil)
}

export async function eliminarHabilidad(id) {
  await espera()
  perfil = { ...perfil, habilidades: perfil.habilidades.filter((h) => h.id !== id) }
  persistir()
  return structuredClone(perfil)
}

const limpiarExperiencia = (datos) => ({ ...datos, hasta: datos.actual ? null : datos.hasta })

export async function agregarExperiencia(datos) {
  await espera()
  const nueva = { ...limpiarExperiencia(datos), id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }
  perfil = { ...perfil, experiencias: [...perfil.experiencias, nueva] }
  persistir()
  return structuredClone(perfil)
}

export async function actualizarExperiencia(id, datos) {
  await espera()
  perfil = {
    ...perfil,
    experiencias: perfil.experiencias.map((e) => (e.id === id ? { ...e, ...limpiarExperiencia(datos) } : e)),
  }
  persistir()
  return structuredClone(perfil)
}

export async function eliminarExperiencia(id) {
  await espera()
  perfil = { ...perfil, experiencias: perfil.experiencias.filter((e) => e.id !== id) }
  persistir()
  return structuredClone(perfil)
}

export async function agregarEnlace({ tipo, url }) {
  await espera()
  if (perfil.enlaces.length >= MAX_ENLACES) throw new Error('LIMITE_ENLACES')
  const nuevo = { id: `enl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, tipo, url: url.trim() }
  perfil = { ...perfil, enlaces: [...perfil.enlaces, nuevo] }
  persistir()
  return structuredClone(perfil)
}

export async function actualizarEnlace(id, { tipo, url }) {
  await espera()
  perfil = { ...perfil, enlaces: perfil.enlaces.map((e) => (e.id === id ? { ...e, tipo, url: url.trim() } : e)) }
  persistir()
  return structuredClone(perfil)
}

export async function eliminarEnlace(id) {
  await espera()
  perfil = { ...perfil, enlaces: perfil.enlaces.filter((e) => e.id !== id) }
  persistir()
  return structuredClone(perfil)
}

// Perfil que ve la empresa al revisar a un postulante (lo usa HU-5).
// Entrega 1: solo existe el estudiante de la semilla. Cuando el grupo defina
// más estudiantes en el contrato de datos, aquí se busca por id.
// Entrega 2: pasa a ser GET /estudiantes/:id/perfil-publico.
export async function obtenerPerfilPublico(idEstudiante) {
  await espera()
  return perfil.id === idEstudiante ? structuredClone(perfil) : null
}

// Útil para volver a los datos de prueba durante el desarrollo.
export async function restablecerPerfil() {
  await espera()
  perfil = structuredClone(PERFIL_VACIO)
  persistir()
  return structuredClone(perfil)
}
