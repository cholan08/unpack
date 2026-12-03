import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'express',
  title: 'Express',
  name: 'Express.js',
  tagline: 'Routes, middleware, errors and project structure for Node APIs: the E in MERN.',
  color: 'orange',
  pillar: 'backend',
  order: 20,
  cover: {
    big: 'EXPRESS',
    full: 'Express.js',
    cloud: ['Routes,', 'middleware,', 'and a', 'tidy API'],
    art: {
      topLeft: iconArt('server', 'Express', 'orange'),
      topRight: flowArt(['Request', 'Middleware', 'Route handler', 'Response'], 'orange'),
      left: codeArt(["app.get('/api/users',", '  (req, res) =>', '    res.json(users));'], 'Route'),
      centre: hubArt('app', ['Routes', 'Middleware', 'Errors', 'Static\nfiles'], 'box', 'orange'),
    },
    side: { title: 'req / res', items: ['req.params', 'req.query', 'req.body', 'res.json()'] },
    why: { title: 'Why Express ?', items: ['Minimal and flexible', 'Huge middleware ecosystem', 'The E in MERN', 'Easy to learn'] },
    footer: 'Everything is middleware!',
  },
  // One page per Fundamentals topic, in the same order as the lessons (content/fundamentals.ts links each
  // topic to its page). The outlines are the lessons' goals; the notes themselves come from the owner.
  pages: [
    pg('first-server', 'Your First Express Server', 'express(), routes and listen', 'req and res helpers', 'Route parameters and req.query', 'express.json() and req.body', 'Status codes; express.Router()'),
    pg('middleware', 'The Middleware Pipeline', 'What middleware is; next()', 'Why the order of app.use() matters', 'Middleware that ends the request', 'How errors reach the error handler'),
    pg('rest-api', 'Designing a REST API', 'Resources as nouns, methods as verbs', 'Choosing the right status code', 'Filtering, sorting and paging', 'Which requests are safe to retry'),
    pg('errors', 'Error Handling', 'Stack traces must not reach users', 'Operational errors vs bugs', 'Errors that carry their own status', 'One error handler', 'When the process should crash'),
    pg('validation', 'Validation', 'Browser checks protect nothing', 'Validate at the edge with a schema', 'Errors a form can display', 'Mass assignment', 'NoSQL injection'),
    pg('config', 'Config & Secrets', 'Config lives outside the code', 'How committed secrets leak', 'Environment variables and .env', 'Validate config at startup', 'Front-end “secrets” are public'),
    revision('app.use vs app.get', 'req.params vs req.query', '400 vs 422 vs 500', 'Operational error vs bug'),
  ],
});
