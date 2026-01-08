import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  split,
} from '@apollo/client';
import { getMainDefinition } from '@apollo/client/utilities';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';

const httpUrl = import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:8000/graphql/';
const wsUrl = import.meta.env.VITE_WS_URL ?? 'ws://localhost:8000/ws/graphql/';

const httpLink = new HttpLink({
  uri: httpUrl,
});

const wsLink = new GraphQLWsLink(
  createClient({
    url: wsUrl,
    connectionParams: () => {
      const organizationSlug = localStorage.getItem('organizationSlug') ?? '';
      return {
        organizationSlug,
      };
    },
    retryAttempts: 5,
    shouldRetry: () => true,
  })
);

// Split links based on operation type
// Subscriptions go through WebSocket, queries/mutations through HTTP
const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    );
  },
  wsLink,
  httpLink
);

export const client = new ApolloClient({
  link: splitLink,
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
