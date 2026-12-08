import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'docker',
  title: 'Docker',
  name: 'Docker',
  tagline: 'Package an app with everything it needs: images, containers, Dockerfiles, volumes, networks and Compose.',
  color: 'blue',
  pillar: 'devops',
  order: 50,
  cover: {
    big: 'DOCKER',
    full: 'Docker',
    cloud: ['Ship the', 'app with', 'its whole', 'world'],
    art: {
      topLeft: iconArt('server', 'Docker'),
      topRight: flowArt(['Dockerfile', 'Build', 'Image', 'Run container']),
      left: codeArt(['FROM node:22-alpine', 'WORKDIR /app', 'COPY . .', 'RUN npm ci', 'CMD ["npm", "start"]'], 'Dockerfile'),
      centre: hubArt('Container', ['Image', 'Volume', 'Network', 'Registry'], 'box'),
    },
    side: { title: 'Commands', items: ['build', 'run', 'ps', 'compose up'] },
    why: { title: 'Why Docker ?', items: ['“Works on my machine” → everywhere', 'Same setup from dev to prod', 'Fast, light isolation', 'The base of Kubernetes'] },
    footer: 'Build once, run anywhere!',
  },
  pages: [
    pg('introduction', 'What a Container Is', 'The problem containers solve', 'Containers vs virtual machines', 'Client, daemon, registry', 'Install and hello-world'),
    pg('images', 'Images & Layers', 'What an image is', 'Layers and the build cache', 'Tags and registries', 'pull, images, rmi'),
    pg('containers', 'Running Containers', 'run, ps, stop, rm', 'Publishing ports with -p', 'Environment variables', 'logs and exec'),
    pg('dockerfile', 'Writing a Dockerfile', 'FROM, WORKDIR, COPY, RUN, CMD', 'CMD vs ENTRYPOINT', '.dockerignore', 'Multi-stage builds'),
    pg('storage', 'Volumes & Storage', 'The container file system', 'Volumes vs bind mounts', 'Persisting a database', 'Backing up a volume'),
    pg('compose', 'Docker Compose', 'compose.yaml', 'Services, networks, volumes', 'How containers find each other', 'A MERN app in Compose'),
    pg('best-practices', 'Good Practice & Security', 'Small images: slim and distroless bases', 'Run as a non-root user', 'Secrets stay out of images', 'Building images in CI'),
    revision('Image vs container', 'Container vs VM', 'CMD vs ENTRYPOINT', 'Volume vs bind mount'),
  ],
});
