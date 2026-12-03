import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'nodejs',
  title: 'Node.js',
  name: 'Node.js',
  tagline: 'JavaScript on the server: the event loop, modules and npm, core modules, streams and scaling: the N in MERN.',
  color: 'green',
  pillar: 'backend',
  order: 10,
  cover: {
    big: 'NODE.JS',
    full: 'Node.js',
    cloud: ['JavaScript', 'outside the', 'browser,', 'non-blocking'],
    art: {
      topLeft: iconArt('server', 'Node', 'green'),
      topRight: flowArt(['Request', 'Event loop', 'Thread pool', 'Callback'], 'green'),
      left: codeArt(["import http from 'node:http';", 'http.createServer(', '  (req, res) => …', ').listen(3000);'], 'Server'),
      centre: hubArt('Node.js', ['File\nsystem', 'Network', 'Streams', 'Processes'], 'server', 'green'),
    },
    side: { title: 'Core', items: ['fs', 'path', 'http', 'events'] },
    why: { title: 'Why Node.js ?', items: ['One language, full stack', 'Great for I/O-heavy apps', 'The npm ecosystem', 'Fast to build APIs'] },
    footer: 'Don’t block the event loop!',
  },
  // One page per Fundamentals topic, in the same order as the lessons (content/fundamentals.ts links each
  // topic to its page). The outlines are the lessons' goals; the notes themselves come from the owner.
  pages: [
    pg('run-node', 'Run JavaScript with Node', 'What Node is — and isn’t', 'Run a file; the REPL', 'process.argv and process.env', 'Read and write files (fs, path)', 'import, require and node: modules'),
    pg('npm-packages', 'npm & Packages', 'package.json', 'Install, use and remove a package', 'dependencies vs devDependencies', 'scripts and npx', 'Version ranges (^, ~) and the lockfile', 'Checking a package before you trust it'),
    pg('http-server', 'A Server Without Express', 'createServer and listen', 'req: method, url, headers', 'res: status, headers, body', 'Routing by hand', 'Reading a JSON body (streams)', 'What Express adds'),
    pg('runtime', 'The Node Runtime', 'What Node is made of (V8, libuv)', 'One thread, thousands of connections', 'The thread pool', 'Streams instead of loading everything', 'Shutting down gracefully'),
    revision('CommonJS vs ES modules', 'dependencies vs devDependencies', '^ vs ~', 'readFile vs a stream'),
  ],
});
