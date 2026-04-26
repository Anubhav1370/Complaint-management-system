import { Navigate } from 'react-router-dom';

/** Legacy route — redirects to unified login. */
export default function StudentLogin() {
  return <Navigate to="/login" replace />;
}
