import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Conversacion from '../componentes/organismos/Conversacion';
import { useSesion } from '../hooks/SesionContexto';
import {
  listarMisContactosApi,
  mensajeErrorApi,
  type Contacto,
} from '../servicios/ferreteriaApi';

export default function MisMensajes() {
  const { usuario, token } = useSesion();
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  function reemplazar(actualizado: Contacto) {
    setContactos((prev) => prev.map((contacto) => (contacto.id === actualizado.id ? actualizado : contacto)));
  }

  useEffect(() => {
    setError('');
    setCargando(true);
    if (!token) {
      setContactos([]);
      setCargando(false);
      return;
    }

    let vigente = true;
    listarMisContactosApi(token)
      .then((lista) => {
        if (vigente) {
          setContactos(lista);
          setError('');
        }
      })
      .catch((e) => {
        if (vigente) setError(mensajeErrorApi(e, 'No fue posible cargar tus consultas.'));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [token]);

  if (!usuario || !token) return <Navigate to="/login" replace />;

  return (
    <div className="container py-5">
      <h1 className="h2 mb-4">Mis consultas</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {cargando && <p className="text-muted">Cargando tus consultas...</p>}
      {!cargando && !error && contactos.length === 0 && (
        <p className="text-muted">Aún no has enviado consultas desde tu cuenta.</p>
      )}
      <div className="d-flex flex-column gap-3">
        {contactos.map((contacto) => (
          <article className="card" key={contacto.id}>
            <div className="card-body">
              <Conversacion contacto={contacto} vista="cliente" token={token} onActualizado={reemplazar} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
