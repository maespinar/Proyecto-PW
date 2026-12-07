import { apiFetch } from '../api'
import { ESTADOS_POSTULACION } from '../constants/catalogos'
import { formatearFecha } from '../utils/catalogoUtils'

const mostrarFecha = (fecha) => (fecha && fecha.includes('-') ? formatearFecha(fecha) : fecha || '—')

function normalizarPostulacion(item) {
  return {
    ...item,
    fechaPostulacion: mostrarFecha(item.fechaPostulacion),
    fechaActualizacion: mostrarFecha(item.fechaActualizacion || item.fechaPostulacion),
    estadoTexto: item.estadoTexto || ESTADOS_POSTULACION[item.estado] || item.estado,
    trazabilidad: Array.isArray(item.trazabilidad) && item.trazabilidad.length > 0
      ? item.trazabilidad
      : [{
          estado: item.estado,
          titulo: ESTADOS_POSTULACION[item.estado] || item.estado,
          fecha: mostrarFecha(item.fechaActualizacion || item.fechaPostulacion),
          descripcion: 'Estado registrado en la plataforma.',
        }],
  }
}

export async function obtenerPostulaciones(estudianteId, signal) {
  const datos = await apiFetch(`/api/estudiantes/${estudianteId}/postulaciones`, { signal })
  return Array.isArray(datos) ? datos.map(normalizarPostulacion) : []
}

export async function crearPostulacion({ convocatoriaId, mensaje = '' }, estudianteId, signal) {
  const creada = await apiFetch(`/api/estudiantes/${estudianteId}/postulaciones`, {
    method: 'POST',
    body: JSON.stringify({ convocatoriaId, mensaje }),
    signal,
  })
  return normalizarPostulacion(creada)
}

export async function retirarPostulacion(id, _estudianteId, signal) {
  const actualizada = await apiFetch(`/api/postulaciones/${id}/retirar`, {
    method: 'PATCH',
    signal,
  })
  return normalizarPostulacion(actualizada)
}
