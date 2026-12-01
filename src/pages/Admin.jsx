import {
  NavLink,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "../components/ProtectedRoute";

import AdminProductos from "./admin/AdminProductos";
import AdminUsuarios from "./admin/AdminUsuarios";
import AdminPedidos from "./admin/AdminPedidos";
import AdminProductoDetalle from "./admin/AdminProductoDetalle";
import AdminPedidoDetalle from "./admin/AdminPedidoDetalle";
import AdminEstadisticas from "./admin/AdminEstadisticas";
import { useAuth } from "../context/AuthContext";

function Admin() {
  const { usuario } = useAuth();
  const esAdministrador = usuario?.tipo === "Administrador";
  return (
    <ProtectedRoute>
      <div className="container py-4">

        <h1 className="mb-4">
          Panel de Administración
        </h1>

        <div className="row">

          <div className="col-12 col-md-3 mb-4">
            <div className="list-group">

              <NavLink
                to="/admin/productos"
                className="list-group-item list-group-item-action"
              >
                Productos
              </NavLink>

              {esAdministrador && (
                  <NavLink
                      to="/admin/usuarios"
                      className="list-group-item list-group-item-action"
                  >
                    Usuarios
                  </NavLink>
              )}

              <NavLink
                to="/admin/pedidos"
                className="list-group-item list-group-item-action"
              >
                Pedidos
              </NavLink>

              {esAdministrador && (
                  <NavLink
                      to="/admin/estadisticas"
                      className="list-group-item list-group-item-action"
                  >
                    Estadísticas
                  </NavLink>
              )}

            </div>
          </div>

          <div className="col-12 col-md-9">

            <Routes>

              <Route
                index
                element={
                  <Navigate
                    to="/admin/productos"
                    replace
                  />
                }
              />

              <Route
                path="productos"
                element={<AdminProductos />}
              />

              <Route
                path="productos/:codigo"
                element={<AdminProductoDetalle />}
              />

              <Route
                  path="usuarios"
                  element={
                    <ProtectedRoute roles={["Administrador"]}>
                      <AdminUsuarios />
                    </ProtectedRoute>
                  }
              />

              <Route
                path="pedidos"
                element={<AdminPedidos />}
              />

              <Route
                path="pedidos/:id"
                element={<AdminPedidoDetalle />}
              />

              <Route
                  path="estadisticas"
                  element={
                    <ProtectedRoute roles={["Administrador"]}>
                      <AdminEstadisticas />
                    </ProtectedRoute>
                  }
              />

            </Routes>

          </div>

        </div>

      </div>
    </ProtectedRoute>
  );
}

export default Admin;