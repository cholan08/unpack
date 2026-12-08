import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'auth',
  title: 'Auth',
  name: 'Authentication & Authorization',
  tagline: 'Who are you, and what may you do? Passwords, sessions, JWT, OAuth, passkeys and MFA, roles, and the attacks to defend against.',
  color: 'pink',
  pillar: 'backend',
  order: 40,
  cover: {
    big: 'AUTH',
    full: 'Authentication & Authorization',
    cloud: ['Who are', 'you, and', 'what may', 'you do?'],
    art: {
      topLeft: iconArt('user', 'Auth', 'pink'),
      topRight: flowArt(['Log in', 'Verify', 'Issue token', 'Access'], 'pink'),
      left: codeArt(['Authorization:', '  Bearer eyJhbGciOi…'], 'Header'),
      centre: hubArt('Identity', ['AuthN:\nwho?', 'AuthZ:\nallowed?', 'Session', 'Token'], 'user', 'pink'),
    },
    side: { title: 'Methods', items: ['Passwords', 'Sessions & JWT', 'OAuth', 'Passkeys'] },
    why: { title: 'Why Auth ?', items: ['Protects user data', 'Every app has logins', 'Top security interview topic', 'Breaches are costly'] },
    footer: 'Trust nothing, verify everything!',
  },
  pages: [
    pg('introduction', 'AuthN vs AuthZ', 'Authentication vs authorization', 'Identity, credentials and factors', 'Where auth fits in a request', 'Build it, use a library, or use a service'),
    pg('passwords', 'Passwords & Hashing', 'Never store plain text', 'Hashing vs encryption', 'Salts, bcrypt and Argon2', 'Resets and breached-password checks'),
    pg('sessions-cookies', 'Sessions & Cookies', 'Server-side sessions', 'Cookie flags: HttpOnly, Secure, SameSite', 'Where sessions are stored', 'Logout and expiry'),
    pg('jwt', 'JSON Web Tokens (JWT)', 'Header, payload, signature', 'Access vs refresh tokens', 'Where to keep a token', 'Revoking a JWT'),
    pg('protecting-routes', 'Protecting Routes', 'Auth middleware in Express', 'Protected pages in React', 'The server decides, never the browser', '401, then back to log in'),
    pg('oauth', 'Log in with Google: OAuth & OIDC', 'Client, authorization server, resource server', 'Authorization code flow + PKCE', 'Scopes and consent', 'OIDC and ID tokens (SAML in one line)'),
    pg('passkeys-mfa', 'Passkeys & MFA', 'Factors: something you know, have, are', 'Authenticator apps (TOTP)', 'Passkeys / WebAuthn', 'Magic links and email codes'),
    pg('authorization', 'Who May Do What', 'Ownership checks', 'Roles (RBAC)', 'Attributes (ABAC), in one line', 'Least privilege'),
    pg('attacks', 'Auth Attacks & Defences', 'Brute force and credential stuffing', 'Session hijacking and fixation', 'Token theft through XSS', 'Rate limits and lockouts'),
    revision('AuthN vs AuthZ', 'Session vs JWT', 'Hashing vs encryption', 'OAuth vs OIDC'),
  ],
});
