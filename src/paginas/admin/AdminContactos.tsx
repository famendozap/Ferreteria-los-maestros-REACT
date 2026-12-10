import { useEffect, useMemo, useState } from 'react';
import Boton from '../../componentes/atomos/Boton';
import Conversacion from '../../componentes/organismos/Conversacion';
import { useSesion } from '../../hooks/SesionContexto';
import {
  eliminarContactoApi,
  listarContactosApi,
  mensajeErrorApi,
  type Contacto,
} from '../../servicios/ferreteriaApi';

export default function AdminContactos() {
  const { token } = useSesion();
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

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

  function reemplazar(actualizado: Contacto) {
    setContactos((prev) => prev.map((c) => (c.id === actualizado.id ? actualizado : c)));
  }

  async function eliminar(contacto: Contacto) {
    if (!token) return;
    if (!window.confirm(`¿Eliminar el mensaje de ${contacto.nombre} y su conversación?`)) return;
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
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <strong>{c.nombre}</strong>
                  <span className="text-muted"> · {c.correo}</span>
                  <span className={`badge ms-2 ${c.registrado ? 'text-bg-success' : 'text-bg-secondary'}`}>
                    {c.registrado ? 'Cliente registrado' : 'Visitante'}
                  </span>
                </div>
                <Boton
                  variante="danger"
                  tamano="sm"
                  aria-label={`Eliminar mensaje de ${c.nombre}`}
                  onClick={() => eliminar(c)}
                >
                  Eliminar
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

