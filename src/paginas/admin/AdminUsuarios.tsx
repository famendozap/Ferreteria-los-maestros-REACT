import { Link, useSearchParams } from 'react-router-dom';
import TablaUsuariosAdmin from '../../componentes/organismos/TablaUsuariosAdmin';
import Boton from '../../componentes/atomos/Boton';

export default function AdminUsuarios() {
  const [parametros] = useSearchParams();
  const soloActivos = parametros.get('estado') === 'activos';

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2 mb-0">{soloActivos ? 'Usuarios activos' : 'Mantenedor de usuarios'}</h1>
        <Link to="/admin/usuarios/nuevo">
          <Boton>+ Nuevo usuario</Boton>
        </Link>
      </div>
      <TablaUsuariosAdmin soloActivos={soloActivos} />
    </div>
  );
}
