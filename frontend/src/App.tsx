import { ApolloProvider } from '@apollo/client/react';
import { RouterProvider } from 'react-router';
import { OrganizationProvider } from './contexts/OrganizationContext.tsx';
import { client } from './lib/apollo';
import { router } from './route';

export default function App() {
  return (
    <ApolloProvider client={client}>
      <OrganizationProvider>
        <RouterProvider router={router} />
      </OrganizationProvider>
    </ApolloProvider>
  );
}

 
