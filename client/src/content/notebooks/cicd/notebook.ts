import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'cicd',
  title: 'CI/CD',
  name: 'CI/CD & DevOps',
  tagline: 'Ship small changes safely and often: pipelines, GitHub Actions, deploy strategies and infrastructure as code.',
  color: 'yellow',
  pillar: 'devops',
  order: 70,
  cover: {
    big: 'CI/CD',
    full: 'CI/CD & DevOps',
    cloud: ['Small', 'changes,', 'shipped safely,', 'often'],
    art: {
      topLeft: iconArt('server', 'CI/CD', 'yellow'),
      topRight: flowArt(['Push', 'Build & test', 'Deploy', 'Monitor'], 'yellow'),
      left: codeArt(['on: push', 'jobs:', '  test:', '    runs-on: ubuntu-latest', '    steps: [npm test]'], 'Workflow'),
      centre: hubArt('Pipeline', ['Build', 'Test', 'Release', 'Observe'], 'box', 'yellow'),
    },
    side: { title: 'Tools', items: ['GH Actions', 'Jenkins', 'Docker', 'Terraform'] },
    why: { title: 'Why CI/CD ?', items: ['Ship faster', 'Fewer broken releases', 'Automate the boring parts', 'The heart of DevOps'] },
    footer: 'If it hurts, do it more often!',
  },
  pages: [
    pg('introduction', 'What CI/CD Is', 'The problem: “works on my machine”', 'Integrate, deliver, deploy', 'The pipeline from push to live', 'DevOps, in one paragraph'),
    pg('ci', 'Continuous Integration', 'Build, lint, test on every push', 'Fast feedback', 'Required checks before merging', 'Artifacts'),
    pg('delivery', 'Continuous Delivery & Deployment', 'Delivery vs deployment', 'Environments: dev, staging, prod', 'Deploy on merge', 'Checking a deploy worked'),
    pg('github-actions', 'GitHub Actions', 'Workflows, jobs, steps', 'Triggers and matrices', 'Secrets and environments', 'Caching, pinned actions, least permissions'),
    pg('strategies', 'Deployment Strategies', 'Preview deployments', 'Rollbacks', 'Blue-green and canary', 'Feature flags'),
    pg('iac', 'Infrastructure as Code', 'Why IaC', 'What Terraform / OpenTofu does', 'State and drift', 'When a small app doesn’t need it'),
    revision('CI vs CD', 'Continuous delivery vs deployment', 'Blue-green vs canary'),
  ],
});
