import { useEffect, useMemo, useState } from 'react';
import Boton from '../../componentes/atomos/Boton';
import Conversacion from '../../componentes/organismos/Conversacion';
import { useSesion } from '../../hooks/SesionContexto';
import {
  cambiarArchivadoContactoApi,
  listarContactosApi,
  mensajeErrorApi,
  type Contacto,
} from '../../servicios/ferreteriaApi';

export default function AdminContactos() {
  const { token } = useSesion();
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [bandeja, setBandeja] = useState<'activas' | 'archivadas'>('activas');
  const [archivandoId, setArchivandoId] = useState<number | null>(null);

  useEffect(() => {
    setError('');
    setCargando(true);
    if (!token) {
      setContactos([]);
      setCargando(false);
      return;
    }
    let vigente = true;
    listarContactosApi(token)
      .then((lista) => {
        if (vigente) {
          setContactos(lista);
          setError('');
        }
      })
      .catch((e) => {
        if (vigente) setError(mensajeErrorApi(e, 'No fue posible cargar los mensajes.'));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [token]);

  const ordenados = useMemo(
    () => [...contactos].sort((a, b) => b.creadoEn.localeCompare(a.creadoEn)),
    [contactos],
  );

  const activas = useMemo(() => ordenados.filter((c) => !c.archivadoAdmin), [ordenados]);
  const archivadas = useMemo(() => ordenados.filter((c) => c.archivadoAdmin), [ordenados]);
  const visibles = bandeja === 'activas' ? activas : archivadas;

  function reemplazar(actualizado: Contacto) {
    setContactos((prev) => prev.map((c) => (c.id === actualizado.id ? actualizado : c)));
  }

  async function cambiarArchivado(contacto: Contacto) {
    if (!token) return;
    setArchivandoId(contacto.id);
    setError('');
    try {
      const actualizado = await cambiarArchivadoContactoApi(contacto.id, !contacto.archivadoAdmin, token);
      reemplazar(actualizado);
    } catch (e) {
      setError(mensajeErrorApi(e, 'No fue posible actualizar el archivo de la conversación.'));
    } finally {
      setArchivandoId(null);
    }
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 mb-0">Mensajes de clientes</h1>
        <span className="text-muted">{ordenados.length} conversaciones</span>
      </div>

      <div className="btn-group mb-4" role="group" aria-label="Bandeja de conversaciones">
        <button
          type="button"
          className={`btn ${bandeja === 'activas' ? 'btn-lm-primary' : 'btn-outline-secondary'}`}
          aria-pressed={bandeja === 'activas'}
          onClick={() => setBandeja('activas')}
        >
          Activas ({activas.length})
        </button>
        <button
          type="button"
          className={`btn ${bandeja === 'archivadas' ? 'btn-lm-primary' : 'btn-outline-secondary'}`}
          aria-pressed={bandeja === 'archivadas'}
          onClick={() => setBandeja('archivadas')}
        >
          Archivadas ({archivadas.length})
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}
      {cargando && <p className="text-muted">Cargando mensajes...</p>}
      {!cargando && !error && visibles.length === 0 && (
        <p className="text-muted">
          {bandeja === 'activas' ? 'No hay conversaciones activas.' : 'No hay conversaciones archivadas.'}
        </p>
      )}

      <div className="d-flex flex-column gap-3">
        {visibles.map((c) => (
          <div key={c.id} className="card">
            <div className="card-body">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <strong>{c.nombre}</strong>
                  <span className="text-muted"> · {c.correo}</span>
                  <span className={`badge ms-2 ${c.registrado ? 'text-bg-success' : 'text-bg-secondary'}`}>
                    {c.registrado ? 'Cliente registrado' : 'Visitante'}
                  </span>
                </div>
                <Boton
                  variante="outline"
                  tamano="sm"
                  aria-label={`${c.archivadoAdmin ? 'Restaurar' : 'Archivar'} conversación de ${c.nombre}`}
                  disabled={archivandoId === c.id}
                  onClick={() => cambiarArchivado(c)}
                >
                  {archivandoId === c.id
                    ? c.archivadoAdmin ? 'Restaurando...' : 'Archivando...'
                    : c.archivadoAdmin ? 'Restaurar' : 'Archivar'}
                </Boton>
              </div>
              <Conversacion contacto={c} vista="admin" token={token ?? ''} onActualizado={reemplazar} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

