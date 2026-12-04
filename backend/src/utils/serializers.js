function plano(valor) {
  return valor?.get ? valor.get({ plain: true }) : valor
}

export function empresaDTO(empresa) {
  const datos = plano(empresa)
  if (!datos) return null
  const { convocatorias, usuario, ...resto } = datos
  return {
    ...resto,
    convocatoriasVigentes: Array.isArray(convocatorias)
      ? convocatorias.filter((item) => item.estado === 'publicada').length
      : undefined,
  }
}

export function convocatoriaDTO(convocatoria) {
  const datos = plano(convocatoria)
  if (!datos) return null
  const { postulaciones, empresa, usuario, ...resto } = datos
  return {
    ...resto,
    subvencion: Number(datos.subvencion),
    funciones: datos.funciones || [],
    carreras: datos.carreras || [],
    habilidades: datos.habilidades || [],
    fechaPublicacion: datos.fechaPublicacion || null,
    fechaCierre: datos.fechaCierre || null,
    ...(Array.isArray(postulaciones) ? { postulantes: postulaciones.length } : {}),
    ...(empresa ? { empresa: empresaDTO(empresa) } : {}),
  }
}

export function perfilDTO(estudiante) {
  const datos = plano(estudiante)
  if (!datos) return null
  const { usuario, postulaciones, guardadas, ...resto } = datos
  return {
    ...resto,
    habilidades: (datos.habilidades || []).map(({ estudianteId, ...item }) => item),
    experiencias: (datos.experiencias || []).map(({ estudianteId, ...item }) => item),
    enlaces: (datos.enlaces || []).map(({ estudianteId, ...item }) => item),
  }
}

export function postulacionDTO(postulacion, { incluirNota = false } = {}) {
  const datos = plano(postulacion)
  if (!datos) return null
  const convocatoria = datos.convocatoria ? plano(datos.convocatoria) : null
  const empresa = convocatoria?.empresa ? plano(convocatoria.empresa) : null
  const estudiante = datos.estudiante ? plano(datos.estudiante) : null
  const nota = datos.nota ? plano(datos.nota) : null

  const resumen = datos.perfilResumen || (estudiante
    ? {
        estudiante: `${estudiante.nombres} ${estudiante.apellidos}`,
        carrera: estudiante.carrera,
        ciclo: estudiante.ciclo,
        habilidadesCount: estudiante.habilidades?.length || 0,
        experienciasCount: estudiante.experiencias?.length || 0,
        enlacesCount: estudiante.enlaces?.length || 0,
      }
    : null)

  return {
    ...datos,
    ...(convocatoria
      ? {
          puesto: convocatoria.puesto,
          modalidad: convocatoria.modalidad,
          jornada: convocatoria.jornada,
          distrito: convocatoria.distrito,
          subvencion: Number(convocatoria.subvencion),
          fechaCierre: convocatoria.fechaCierre,
          convocatoriaEstado: convocatoria.estado,
        }
      : {}),
    ...(empresa
      ? {
          empresa: empresa.nombreComercial,
          empresaSiglas: empresa.iniciales,
          rubro: empresa.sector,
        }
      : {}),
    ...(estudiante
      ? {
          nombre: `${estudiante.nombres} ${estudiante.apellidos}`,
          carrera: estudiante.carrera,
          ciclo: estudiante.ciclo,
        }
      : {}),
    ...(resumen ? { perfilResumen: resumen } : {}),
    ...(incluirNota ? { nota: nota?.texto || '' } : {}),
  }
}
