import { createBrowserRouter } from 'react-router';
import { HealthPage } from '../features/health/views/HealthPage';

export const router = createBrowserRouter([
  { path: '/', element: <HealthPage /> },
]);
