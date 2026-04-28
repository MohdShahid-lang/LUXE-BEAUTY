import { Navigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

function PublicOnlyRoute({ children }) {
  const { checkingAuth, isAuthenticated } = useAuth();

  if (checkingAuth) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default PublicOnlyRoute;
