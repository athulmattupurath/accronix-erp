import { RouterProvider } from 'react-router-dom';

import { ToastProvider } from './components/toast/toast-provider';
import { AuthProvider } from './features/auth/auth-context';
import { router } from './router';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
