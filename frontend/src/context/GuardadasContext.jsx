import { useEffect, useState } from 'react'
import { GuardadasContext } from './guardadasContexto'
import { apiFetch } from '../api'
import { fechaDeHoy } from '../utils/catalogoUtils'

export const GuardadasProvider = ({ children, usuario }) => {
  const [guardadas, setGuardadas] = useState([])

  useEffect(() => {
    if (usuario?.rol !== 'estudiante' || !usuario?.id) return
    let activo = true
    apiFetch(`/api/estudiantes/${usuario.id}/guardadas`)
      .then((datos) => {
        if (activo && Array.isArray(datos)) setGuardadas(datos)
      })
      .catch(() => {})
    return () => {
      activo = false
    }
  }, [usuario])

  const estaGuardada = (convocatoriaId) => guardadas.some((g) => g.convocatoriaId === convocatoriaId)

  const guardar = async (convocatoriaId) => {
    const nueva = { convocatoriaId, fechaGuardado: fechaDeHoy() }
    setGuardadas((prev) => [nueva, ...prev.filter((g) => g.convocatoriaId !== convocatoriaId)])
    if (usuario?.rol === 'estudiante' && usuario?.id) {
      try {
        await apiFetch(`/api/estudiantes/${usuario.id}/guardadas`, {
          method: 'POST',
          body: JSON.stringify({ convocatoriaId }),
        })
      } catch {
        setGuardadas((prev) => prev.filter((g) => g.convocatoriaId !== convocatoriaId))
      }
    }
  }

  const quitar = async (convocatoriaId) => {
    const prevGuardadas = guardadas
    setGuardadas((prev) => prev.filter((g) => g.convocatoriaId !== convocatoriaId))
    if (usuario?.rol === 'estudiante' && usuario?.id) {
      try {
        await apiFetch(`/api/estudiantes/${usuario.id}/guardadas/${convocatoriaId}`, {
          method: 'DELETE',
        })
      } catch {
        setGuardadas(prevGuardadas)
      }
    }
  }

  return (
    <GuardadasContext.Provider value={{ guardadas, estaGuardada, guardar, quitar }}>
      {children}
    </GuardadasContext.Provider>
  )
}
