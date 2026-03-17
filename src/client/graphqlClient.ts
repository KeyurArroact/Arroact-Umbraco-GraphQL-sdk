import { GraphQLClient } from 'graphql-request';
import { SdkConfig } from '../types/config.types';

export function createGraphQLClient(config: SdkConfig): GraphQLClient {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (config.apiKey) {
    headers['Authorization'] = `Bearer ${config.apiKey}`;
  }

  const clientOptions: ConstructorParameters<typeof GraphQLClient>[1] = {
    headers,
  };

  // In development, allow self-signed certificates for localhost
  if (config.environment === 'development' && config.graphqlUrl.includes('localhost')) {
    // Only import https in Node.js environment
    if (typeof window === 'undefined') {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const https = require('https');
        const agent = new https.Agent({
          rejectUnauthorized: false,
        });
        clientOptions.fetch = (url: RequestInfo | URL, init?: RequestInit) => {
          return fetch(url, { ...init, agent } as RequestInit);
        };
      } catch (error) {
        // If https module is not available, continue without custom agent
      }
    }
  }

  const client = new GraphQLClient(config.graphqlUrl, clientOptions);

  return client;
}
