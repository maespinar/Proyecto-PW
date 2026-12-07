import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { ConvocatoriasContext } from './convocatoriasContexto';

const ESTADOS_UI = {
  publicada: 'Vigente',
  cerrada: 'Cerrada',
  borrador: 'Borrador',
};

const formatearFecha = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '—');

function mapearConvocatoria(c) {
  return {
    ...c,
    carreras: Array.isArray(c.carreras) ? c.carreras.join(', ') || '—' : c.carreras || '—',
    publicacion: formatearFecha(c.fechaPublicacion),
    cierre: formatearFecha(c.fechaCierre),
    postulantes: Number(c.postulantes ?? 0),
    estado: ESTADOS_UI[c.estado] || c.estado || 'Borrador',
  };
}

export default function ConvocatoriasProvider({ children, usuario }) {
  const [lista, setLista] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (usuario?.rol !== 'empresa' || !usuario?.id) return;

    let activo = true;
    apiFetch(`/api/empresas/${usuario.id}/convocatorias`)
      .then((datos) => {
        if (!activo) return;
        setLista(Array.isArray(datos) ? datos.map(mapearConvocatoria) : []);
        setError('');
      })
      .catch((err) => {
        if (!activo) return;
        setError(err.message || 'No se pudieron cargar las convocatorias.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [usuario, intento]);

  const cerrarConvocatoria = async (id) => {
    const actualizada = await apiFetch(`/api/convocatorias/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado: 'cerrada' }),
    });
    const mapeada = mapearConvocatoria(actualizada);
    setLista((actual) => actual.map((c) => (c.id === id ? mapeada : c)));
    return mapeada;
  };

  const agregarConvocatoria = async (nueva) => {
    const creada = await apiFetch('/api/convocatorias', {
      method: 'POST',
      body: JSON.stringify(nueva),
    });
    const mapeada = mapearConvocatoria(creada);
    setLista((actual) => [mapeada, ...actual]);
    return mapeada;
  };

  return (
    <ConvocatoriasContext.Provider
      value={{ lista, cerrarConvocatoria, agregarConvocatoria, cargando, error, reintentar: () => setIntento((n) => n + 1) }}
    >
      {children}
    </ConvocatoriasContext.Provider>
  );
}
