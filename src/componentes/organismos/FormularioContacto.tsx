import { useState, type FormEvent } from 'react';
import CampoFormulario from '../moleculas/CampoFormulario';
import Boton from '../atomos/Boton';
import { validarContacto } from '../../utils/validaciones';
import { crearContactoApi } from '../../servicios/ferreteriaApi';
import { useSesion } from '../../hooks/SesionContexto';

const MAX_CARACTERES = 500;

export default function FormularioContacto() {
  const { usuario, token } = useSesion();
  const [datos, setDatos] = useState(() => ({
    nombre: usuario ? `${usuario.nombre} ${usuario.apellidos}`.trim() : '',
    mail: usuario?.mail ?? '',
    titulo: '',
    mensaje: '',
  }));
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState('');

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    const resultado = validarContacto(datos);
    setErrores(resultado.errores);
    if (!resultado.valido) return;
    if (!usuario || !token) {
      setErrorGeneral('Inicia sesión o crea una cuenta para enviar tu consulta y recibir respuestas en Mis mensajes.');
      return;
    }

    setEnviando(true);
    setErrorGeneral('');
    try {
      await crearContactoApi(datos.nombre, datos.mail, datos.titulo, datos.mensaje, token);
      setEnviado(true);
      setDatos((p) => ({ ...p, titulo: '', mensaje: '' }));
    } catch (error) {
      setErrorGeneral(error instanceof Error ? error.message : 'No fue posible enviar el mensaje.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form noValidate onSubmit={manejarEnvio} className="mx-auto" style={{ maxWidth: '560px' }}>
      {errorGeneral && <div className="alert alert-danger py-2">{errorGeneral}</div>}

      {enviado && (
        <div className="alert alert-success py-2">
          ¡Gracias por escribirnos! Tu consulta quedó guardada. Puedes ver las respuestas en “Mis mensajes”.
        </div>
      )}

      {(!usuario || !token) && (
        <div className="alert alert-info py-2">
          <p className="mb-2">Para enviar la consulta y recibir la respuesta aquí, necesitas una cuenta.</p>
          <div className="d-flex flex-wrap gap-2">
            <a href="/login" className="btn btn-sm btn-lm-primary">Ya tengo cuenta</a>
            <a href="/registro" className="btn btn-sm btn-outline-secondary">Crear cuenta</a>
          </div>
        </div>
      )}

      <CampoFormulario
        etiqueta="Nombre"
        id="nombreContacto"
        value={datos.nombre}
        onChange={(e) => setDatos((p) => ({ ...p, nombre: e.target.value }))}
        error={errores.nombre}
      />
      <CampoFormulario
        etiqueta="Correo de tu cuenta"
        id="mailContacto"
        type="email"
        value={datos.mail}
        readOnly
        error={errores.mail}
      />

      <div className="mb-3">
        <label htmlFor="tituloContacto" className="form-label">Título de la consulta</label>
        <input
          id="tituloContacto"
          className={`form-control ${errores.titulo ? 'is-invalid' : ''}`}
          type="text"
          maxLength={100}
          value={datos.titulo}
          onChange={(e) => setDatos((p) => ({ ...p, titulo: e.target.value }))}
          placeholder="Ej.: Duda sobre especificaciones de un producto"
        />
        {errores.titulo && <div className="invalid-feedback">{errores.titulo}</div>}
      </div>

      <div className="mb-3">
        <label htmlFor="mensaje" className="form-label">
          Comentario
        </label>
        <textarea
          id="mensaje"
          className={`form-control ${errores.mensaje ? 'is-invalid' : ''}`}
          rows={5}
          maxLength={MAX_CARACTERES}
          value={datos.mensaje}
          onChange={(e) => setDatos((p) => ({ ...p, mensaje: e.target.value }))}
        />
        <div className="d-flex justify-content-between">
          {errores.mensaje && <div className="invalid-feedback d-block">{errores.mensaje}</div>}
          <div className="contador-caracteres small text-muted ms-auto">
            {datos.mensaje.length} / {MAX_CARACTERES}
          </div>
        </div>
      </div>

      <Boton type="submit" className="w-100">
        {enviando ? 'Enviando mensaje...' : 'Enviar mensaje'}
      </Boton>
    </form>
  );
}
