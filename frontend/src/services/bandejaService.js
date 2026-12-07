import { apiFetch } from '../api'

export async function obtenerBandeja(empresaId, convocatoriaId, signal) {
  let idDestino = convocatoriaId
  if (!idDestino) {
    const lista = await apiFetch(`/api/empresas/${empresaId}/convocatorias`, { signal })
    const primera = Array.isArray(lista) ? lista.find((c) => c.estado !== 'borrador') : null
    if (!primera) throw new Error('Aún no tienes convocatorias publicadas.')
    idDestino = primera.id
  }
  return apiFetch(`/api/convocatorias/${idDestino}/postulantes`, { signal })
}

export async function cambiarEstados(_empresaId, convocatoriaId, ids, estado, signal) {
  return apiFetch(`/api/convocatorias/${convocatoriaId}/postulaciones/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ ids, estado }),
    signal,
  })
}

export async function guardarNota(_empresaId, convocatoriaId, id, texto, signal) {
  const resultado = await apiFetch(`/api/convocatorias/${convocatoriaId}/postulaciones/${id}/nota`, {
    method: 'PUT',
    body: JSON.stringify({ texto: texto.trim() }),
    signal,
  })
  return resultado?.texto ?? texto.trim()
}

export async function modificarConvocatoria(_empresaId, convocatoriaId, datos, signal) {
  return apiFetch(`/api/convocatorias/${convocatoriaId}`, {
    method: 'PUT',
    body: JSON.stringify({
      puesto: datos.puesto.trim(),
      descripcion: datos.descripcion.trim(),
      fechaCierre: datos.fechaCierre,
      vacantes: Number(datos.vacantes),
    }),
    signal,
  })
}

export async function cerrarConvocatoria(_empresaId, convocatoriaId, signal) {
  return apiFetch(`/api/convocatorias/${convocatoriaId}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado: 'cerrada' }),
    signal,
  })
}

export async function obtenerPerfilPostulante(postulante, signal) {
  return apiFetch(`/api/estudiantes/${postulante.estudianteId}/perfil-publico`, { signal })
}
