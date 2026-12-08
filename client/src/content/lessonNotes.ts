/**
 * The handwritten notes a Stage 1–5 lesson leads to — the notebook pages the end of the lesson offers.
 * (Fundamentals lessons get theirs from TOPICS in content/fundamentals.ts, with their docs and subject.)
 *
 * A ref is '<book>/<page>', a page listed in content/notebooks/<book>/notebook.ts. A page that isn't
 * written yet shows as "coming soon". A lesson with no entry simply ends without notes.
 * In dev, an unknown lesson or page, or a Fundamentals lesson listed here, is reported in the console.
 */
export const LESSON_NOTES: Record<string, string[]> = {
  // Connecting the Stack
  'request-journey': ['rest-apis/introduction'],
  cors: ['web-security/csrf-cors'],
  'api-from-react': ['rest-apis/methods-status'],
  websockets: ['rest-apis/realtime'],

  // Auth & Security
  'authn-authz': ['auth/introduction'],
  hashing: ['auth/passwords'],
  'sessions-tokens': ['auth/sessions-cookies', 'auth/jwt'],
  'jwt-auth': ['auth/jwt'],
  'web-attacks': ['web-security/injection', 'web-security/xss', 'web-security/csrf-cors'],
  'protected-routes': ['auth/protecting-routes', 'auth/authorization'],

  // Shipping Software
  testing: ['testing/introduction', 'testing/pyramid'],
  deploying: ['cicd/delivery'],
  cicd: ['cicd/introduction', 'cicd/ci', 'cicd/github-actions'],
  containers: ['docker/introduction', 'docker/dockerfile'],

  // Performance & Scale
  caching: ['redis/caching', 'system-design/caching'],
  pagination: ['rest-apis/design'],
  'rate-limiting': ['rest-apis/securing'],
  observability: ['backend-engineering/observability'],

  // Build It
  'design-todo': ['system-design/approach', 'system-design/case-studies'],
  'design-cart': ['system-design/approach', 'system-design/case-studies'],
  'design-chat': ['system-design/approach', 'system-design/case-studies'],

  // Real-World Building Blocks
  'llm-apps': ['ai-fundamentals/llm-api', 'ai-fundamentals/rag'],
  'background-jobs': ['backend-engineering/queues', 'redis/pubsub-streams'],
  automation: ['n8n/introduction'],
};
