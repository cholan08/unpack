import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'backend-engineering',
  title: 'Backend',
  name: 'Backend Engineering',
  tagline: 'Beyond CRUD: layers, validation and errors, background jobs, logging and monitoring, and config for production.',
  color: 'green',
  pillar: 'backend',
  order: 60,
  cover: {
    big: 'BACKEND',
    full: 'Backend Engineering',
    cloud: ['Logic,', 'data, and', 'reliability', 'at scale'],
    art: {
      topLeft: iconArt('server', 'Backend', 'green'),
      topRight: flowArt(['Request', 'Validate', 'Business logic', 'Database'], 'green'),
      left: codeArt(['GET /orders/7', '→ auth → service', '→ repo → db', '← 200 OK'], 'Request'),
      centre: hubArt('Service', ['APIs', 'Data', 'Queues', 'Monitoring'], 'server', 'green'),
    },
    side: { title: 'Skills', items: ['Layers', 'Validation', 'Queues', 'Logging'] },
    why: { title: 'Why Backend ?', items: ['Powers every app', 'Solves real data problems', 'High-impact careers', 'Scale to millions'] },
    footer: 'Make it work, make it right, make it fast!',
  },
  pages: [
    pg('introduction', 'What a Backend Does', 'The request lifecycle', 'Stateless vs stateful', 'What lives on the server, and why', 'Start with one service'),
    pg('architecture', 'Layers: Routes, Services, Data', 'Routes and controllers', 'Services hold the rules', 'The data layer', 'Where a new piece of code goes'),
    pg('validation-errors', 'Validation & Errors', 'Validate at the edge', 'Error types and status codes', 'One error format', 'Retries and idempotency'),
    pg('queues', 'Background Jobs & Queues', 'Why some work waits', 'Queues and workers', 'Scheduled jobs', 'Retries and at-least-once delivery'),
    pg('observability', 'Logging, Monitoring & Tracing', 'Structured logs', 'Metrics and dashboards', 'Tracing a request', 'Alerts that matter'),
    pg('operations', 'Config, Env & Secrets', 'Config in the environment', 'Secrets out of the code', 'Health checks', 'Graceful shutdown'),
    revision('Monolith vs microservices', 'Sync vs async', 'Logs vs metrics vs traces'),
  ],
});
