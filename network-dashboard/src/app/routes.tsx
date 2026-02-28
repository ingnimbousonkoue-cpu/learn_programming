import { createBrowserRouter, Navigate, redirect } from 'react-router';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';

// Loader pour vérifier l'authentification
function dashboardLoader() {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  if (!isAuthenticated) {
    return redirect('/');
  }
  
  return null;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
    loader: dashboardLoader,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);