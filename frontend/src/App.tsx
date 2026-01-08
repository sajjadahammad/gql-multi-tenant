import { ApolloProvider } from '@apollo/client/react';
import { RouterProvider } from 'react-router';
import { OrganizationProvider } from './contexts/OrganizationContext';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ToastContainer } from './components/ui/Toast';
import { client } from './lib/apollo';
import { router } from './route';

export default function App() {
  return (
    <ApolloProvider client={client}>
      <AuthProvider>
        <ToastProvider>
          <OrganizationProvider>
            <RouterProvider router={router} />
            <ToastContainer />
          </OrganizationProvider>
        </ToastProvider>
      </AuthProvider>
    </ApolloProvider>
  );
}
