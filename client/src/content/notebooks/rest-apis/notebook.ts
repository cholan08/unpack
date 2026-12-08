import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'rest-apis',
  title: 'APIs',
  name: 'REST & GraphQL APIs',
  tagline: 'How apps talk: REST design, methods and status codes, securing and documenting APIs, real-time, and the other styles.',
  color: 'purple',
  pillar: 'backend',
  order: 30,
  cover: {
    big: 'API',
    full: 'REST & GraphQL APIs',
    cloud: ['Clients', 'ask,', 'servers', 'answer'],
    art: {
      topLeft: iconArt('server', 'API', 'purple'),
      topRight: flowArt(['Client', 'GET /users/42', 'Server', '200 + JSON'], 'purple'),
      left: codeArt(['GET    /users', 'POST   /users', 'PATCH  /users/42', 'DELETE /users/42'], 'REST'),
      centre: hubArt('API', ['Resources', 'Methods', 'Status\ncodes', 'JSON'], 'box', 'purple'),
    },
    side: { title: 'Methods', items: ['GET', 'POST', 'PUT / PATCH', 'DELETE'] },
    why: { title: 'Why APIs ?', items: ['How apps talk to each other', 'Frontend ↔ backend contract', 'Third-party integrations', 'Every backend job needs it'] },
    footer: 'A good API is a good contract!',
  },
  pages: [
    pg('introduction', 'Introduction to APIs', 'What an API is', 'Web APIs vs library APIs', 'The request / response cycle', 'The JSON format'),
    pg('rest', 'REST Principles', 'Resources and URLs', 'Statelessness', 'A uniform interface', 'What “RESTful” means in practice'),
    pg('methods-status', 'HTTP Methods & Status Codes', 'Safe and idempotent methods', 'PUT vs PATCH', '2xx, 3xx, 4xx, 5xx', 'Choosing the right code'),
    pg('design', 'Designing an API', 'Naming and nesting', 'One error format', 'Pagination, filtering, sorting', 'Versioning'),
    pg('securing', 'Securing an API', 'Auth: sessions, tokens, API keys', 'CORS', 'Rate limits', 'Validating every input'),
    pg('docs-testing', 'Docs & Testing', 'OpenAPI', 'curl and API clients', 'Testing endpoints automatically', 'Mock servers'),
    pg('realtime', 'Real-time: WebSockets & SSE', 'Polling vs long polling', 'WebSockets', 'Server-Sent Events', 'Webhooks'),
    pg('other-styles', 'Other Styles: GraphQL, tRPC, gRPC', 'GraphQL: one endpoint, a schema, queries', 'tRPC: typed calls in a TypeScript app', 'gRPC: protobuf between services', 'When to pick each, and when REST is enough'),
    revision('REST vs GraphQL', 'PUT vs PATCH', '401 vs 403'),
  ],
});
