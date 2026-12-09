import { useEffect, useMemo, useState } from 'react';
import Boton from '../../componentes/atomos/Boton';
import { useSesion } from '../../hooks/SesionContexto';
import {
  eliminarContactoApi,
  listarContactosApi,
  mensajeErrorApi,
  type Contacto,
} from '../../servicios/ferreteriaApi';


function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? ''
    : fecha.toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
}

export default function AdminContactos() {
  const { token } = useSesion();
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let vigente = true;
    listarContactosApi(token)
      .then((lista) => {
        if (vigente) setContactos(lista);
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

  async function eliminar(contacto: Contacto) {
    if (!token) return;
    if (!window.confirm(`¿Eliminar el mensaje de ${contacto.nombre}?`)) return;
    try {
      await eliminarContactoApi(contacto.id, token);
      setContactos((prev) => prev.filter((c) => c.id !== contacto.id));
      setError('');
    } catch (e) {
      setError(mensajeErrorApi(e, 'No fue posible eliminar el mensaje.'));
    }
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 mb-0">Mensajes de clientes</h1>
        <span className="text-muted">
          {ordenados.length} {ordenados.length === 1 ? 'mensaje' : 'mensajes'}
        </span>
      </div>

      {error && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}
      {cargando && <p className="text-muted">Cargando mensajes...</p>}
      {!cargando && !error && ordenados.length === 0 && (
        <p className="text-muted">Aún no hay mensajes de clientes.</p>
      )}

      <div className="d-flex flex-column gap-3">
        {ordenados.map((c) => (
          <div key={c.id} className="card">
            <div className="card-body">
              <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                <div>
                  <strong>{c.nombre}</strong>
                  <span className="text-muted"> · {c.correo}</span>
                </div>
                <small className="text-muted">{formatearFecha(c.creadoEn)}</small>
              </div>
              <p className="mb-3" style={{ whiteSpace: 'pre-wrap' }}>
                {c.comentario}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <a
                  className="btn btn-sm btn-outline-secondary"
                  href={`mailto:${c.correo}?subject=${encodeURIComponent('Respuesta a tu mensaje - Ferretería Los Maestros')}`}
                >
                  Responder por correo
                </a>
                <Boton
                  variante="danger"
                  tamano="sm"
                  aria-label={`Eliminar mensaje de ${c.nombre}`}
                  onClick={() => eliminar(c)}
                >
                  Eliminar
                </Boton>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


