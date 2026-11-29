import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLES_STAFF = ["Administrador", "Vendedor"];

function ProtectedRoute({ children, roles = ROLES_STAFF }) {
  const { usuario } = useAuth();

  if (!usuario || !roles.includes(usuario.tipo)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;