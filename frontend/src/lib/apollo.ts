import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  from,
} from '@apollo/client';
import { connectApolloClientToVSCodeDevTools } from '@apollo/client-devtools-vscode';

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:8000/graphql/',
});

// const authLink = setContext((_, { headers }) => {
//   const organizationSlug =
//     typeof window !== 'undefined'
//       ? localStorage.getItem('organizationSlug')
//       : '';

//   return {
//     headers: {
//       ...headers,
//       'X-Organization-Slug': organizationSlug ?? '',
//     },
//   };
// });

export const client = new ApolloClient({
  link: from([ httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      Project: {
        fields: {
          tasks: {
            merge(_, incoming) {
              return incoming;
            },
          },
        },
      },
      Task: {
        fields: {
          comments: {
            merge(_, incoming) {
              return incoming;
            },
          },
        },
      },
    },
  }),
});


const devtoolsRegistration = connectApolloClientToVSCodeDevTools(

  client,

  "ws://localhost:7095"

);