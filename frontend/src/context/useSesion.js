import { useEffect, useState } from 'react'
import {
  cerrarSesionRemota,
  guardarSesion,
  obtenerSesionGuardada,
  suscribirCambiosSesion,
  verificarSesionActual,
} from '../services/sesionService'

export function useSesion() {
  const [usuario, setUsuario] = useState(obtenerSesionGuardada)

  useEffect(() => {
    verificarSesionActual().then((usuarioActual) => {
      if (usuarioActual) setUsuario(usuarioActual)
    })
    return suscribirCambiosSesion(setUsuario)
  }, [])

  function iniciarSesion(datosSesion, recordar) {
    setUsuario(guardarSesion(datosSesion, recordar))
  }

  function cerrarSesion() {
    cerrarSesionRemota()
    setUsuario(null)
  }

  return { usuario, iniciarSesion, cerrarSesion }
}
