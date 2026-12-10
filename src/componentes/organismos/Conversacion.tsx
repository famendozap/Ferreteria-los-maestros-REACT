import { useState, type FormEvent } from 'react';
import {
  mensajeErrorApi,
  responderContactoApi,
  type Contacto,
} from '../../servicios/ferreteriaApi';

interface Props {
  contacto: Contacto;
  vista: 'admin' | 'cliente';
  token: string;
  onActualizado?: (contacto: Contacto) => void;
}

function fechaLegible(iso: string): string {
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? ''
    : fecha.toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
}

export default function Conversacion({ contacto, vista, token, onActualizado }: Props) {
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const esAdmin = vista === 'admin';
  const puedeResponder = Boolean(token) && (esAdmin || contacto.registrado);

  async function enviarRespuesta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = mensaje.trim();
    if (!texto || !puedeResponder || enviando) return;

    setEnviando(true);
    setError('');
    try {
      const actualizado = await responderContactoApi(contacto.id, texto, token);
      onActualizado?.(actualizado);
      setMensaje('');
    } catch (e) {
      setError(mensajeErrorApi(e, 'No fue posible enviar la respuesta.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section aria-label={`Conversación con ${contacto.nombre}`}>
      <h2 className="h5 mb-3">{contacto.titulo}</h2>
      <div className="rounded border bg-light p-3 mb-3">
        <div className="d-flex justify-content-between gap-2 mb-2">
          <strong>{contacto.nombre}</strong>
          <small className="text-muted">{fechaLegible(contacto.creadoEn)}</small>
        </div>
        <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>{contacto.comentario}</p>
      </div>

      <div className="d-flex flex-column gap-2 mb-3" aria-live="polite">
        {contacto.respuestas.map((respuesta) => {
          const esRespuestaAdmin = respuesta.autor === 'ADMIN';
          return (
            <article
              key={respuesta.id}
              className={`rounded border p-3 ${esRespuestaAdmin ? 'border-primary-subtle ms-md-5' : 'me-md-5'}`}
            >
              <div className="d-flex justify-content-between gap-2 mb-2">
                <strong>{esRespuestaAdmin ? 'Ferretería Los Maestros' : contacto.nombre}</strong>
                <small className="text-muted">{fechaLegible(respuesta.creadoEn)}</small>
              </div>
              <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>{respuesta.mensaje}</p>
            </article>
          );
        })}
      </div>

      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

      {puedeResponder ? (
        <form onSubmit={enviarRespuesta}>
          <label className="form-label" htmlFor={`respuesta-${contacto.id}`}>
            {esAdmin ? 'Responder al cliente' : 'Escribir una respuesta'}
          </label>
          <textarea
            id={`respuesta-${contacto.id}`}
            className="form-control mb-2"
            rows={3}
            maxLength={1000}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            required
          />
          <button className="btn btn-lm-primary" type="submit" disabled={enviando || !mensaje.trim()}>
            {enviando ? 'Enviando...' : 'Enviar respuesta'}
          </button>
        </form>
      ) : esAdmin && !contacto.registrado ? (
        <p className="alert alert-info py-2 mb-0">
          Este mensaje lo envió un visitante sin cuenta. No podrá consultar una respuesta dentro de la aplicación.
        </p>
      ) : null}
    </section>
  );
}
