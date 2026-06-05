import { useAuth } from "../../context/AuthContext.jsx";

function RoleGuard({ allowedRoles = [], children }) {
  const { role } = useAuth();

  if (!allowedRoles.includes(role)) {
    return null;
  }

  return children;
}

export default RoleGuard;
