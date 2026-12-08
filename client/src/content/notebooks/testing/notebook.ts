import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'testing',
  title: 'Testing',
  name: 'Software Testing',
  tagline: 'Prove it works and keep it working: the test pyramid, unit tests, mocks, React and API tests, E2E and TDD.',
  color: 'green',
  pillar: 'devops',
  order: 40,
  cover: {
    big: 'TESTING',
    full: 'Software Testing',
    cloud: ['Prove it', 'works,', 'keep it', 'working'],
    art: {
      topLeft: iconArt('laptop', 'Tests', 'green'),
      topRight: flowArt(['Write a test', 'Red ✗', 'Green ✓', 'Refactor'], 'green'),
      left: codeArt(["test('adds', () => {", '  expect(add(2, 3))', '    .toBe(5);', '});'], 'Vitest'),
      centre: hubArt('Pyramid', ['Unit', 'Integration', 'End-to-end', 'Manual'], 'box', 'green'),
    },
    side: { title: 'Tools', items: ['Vitest / Jest', 'Testing Lib.', 'Supertest', 'Playwright'] },
    why: { title: 'Why Testing ?', items: ['Ship with confidence', 'Refactor safely', 'Catch regressions', 'Living documentation'] },
    footer: 'Untested code is broken code!',
  },
  pages: [
    pg('introduction', 'Why Test', 'What a test is', 'Manual vs automated', 'What tests buy you, and what they don’t', 'Tests and AI-written code'),
    pg('pyramid', 'The Test Pyramid', 'Unit, integration, end-to-end', 'Why the pyramid has that shape', 'Fast vs realistic', 'What to test first'),
    pg('unit', 'Unit Tests', 'Arrange, Act, Assert', 'Vitest / Jest basics', 'Matchers', 'Naming and structure'),
    pg('mocks', 'Mocks, Stubs & Spies', 'Test doubles', 'Mocking modules and fetch', 'Fake timers', 'When not to mock'),
    pg('react', 'Testing React', 'React Testing Library', 'Querying by role', 'User events', 'Async UI tests'),
    pg('api', 'Testing APIs', 'Supertest with Express', 'A test database', 'Fixtures and factories', 'Testing auth and errors'),
    pg('e2e', 'End-to-End Tests', 'Playwright and Cypress', 'Selectors that survive change', 'Flaky tests and how to fix them', 'Running in CI'),
    pg('tdd', 'TDD & Coverage', 'Red, green, refactor', 'Coverage: what it measures', 'Why 100% is not the goal', 'BDD, in one line'),
    revision('Unit vs integration', 'Mock vs stub vs spy', 'TDD vs testing after'),
  ],
});
