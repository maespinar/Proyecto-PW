import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { EmpresaContext } from './empresaContexto';

const EMPRESA_VACIA = {
  id: '',
  razonSocial: '',
  nombreComercial: '',
  ruc: '',
  sector: '',
  tamano: '',
  sitioWeb: '',
  descripcion: '',
  direccion: '',
  distrito: '',
  correo: '',
  telefono: '',
};

export default function EmpresaProvider({ children, usuario }) {
  const [empresa, setEmpresa] = useState(EMPRESA_VACIA);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (usuario?.rol !== 'empresa' || !usuario?.id) return;

    let activo = true;
    apiFetch(`/api/empresas/${usuario.id}`)
      .then((datos) => {
        if (!activo) return;
        setEmpresa({ ...EMPRESA_VACIA, ...datos });
        setError('');
      })
      .catch((err) => {
        if (!activo) return;
        setError(err.message || 'No se pudieron cargar los datos de la empresa.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [usuario, intento]);

  const guardarEmpresa = async (datos) => {
    if (!empresa.id) throw new Error('No hay una empresa activa.');
    const actualizada = await apiFetch(`/api/empresas/${empresa.id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
    setEmpresa({ ...EMPRESA_VACIA, ...actualizada });
    setError('');
    return actualizada;
  };

  return (
    <EmpresaContext.Provider value={{ empresa, guardarEmpresa, cargando, error, reintentar: () => setIntento((n) => n + 1) }}>
      {children}
    </EmpresaContext.Provider>
  );
}
