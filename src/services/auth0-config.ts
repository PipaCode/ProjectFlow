// Auth0 configuration
// Set these environment variables in your .env file:
// VITE_AUTH0_DOMAIN=your-tenant.auth0.com
// VITE_AUTH0_CLIENT_ID=your-client-id
// VITE_AUTH0_AUDIENCE=https://your-api-identifier (optional, for API access tokens)

export const auth0Config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN as string,
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID as string,
  audience: import.meta.env.VITE_AUTH0_AUDIENCE as string | undefined,
};

export const isAuth0Configured = Boolean(auth0Config.domain && auth0Config.clientId);
