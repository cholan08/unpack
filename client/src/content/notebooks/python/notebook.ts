import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'python',
  title: 'Python',
  name: 'Python 3',
  tagline: 'Your second language: values, control flow, collections, packages, files and a FastAPI server — and the door to AI and data.',
  color: 'green',
  pillar: 'backend',
  order: 40,
  cover: {
    big: 'PYTHON',
    full: 'Python 3',
    cloud: ['Same ideas,', 'new spelling,', 'and the door', 'to AI'],
    art: {
      topLeft: iconArt('laptop', 'Python', 'green'),
      topRight: flowArt(['Script', 'Packages', 'Server', 'AI & data'], 'green'),
      left: codeArt(['def total(n, price=180):', '    return n * price', 'print(total(2))'], 'Function'),
      centre: hubArt('Python', ['Lists', 'Dicts', 'Files', 'FastAPI'], 'box', 'green'),
    },
    side: { title: 'Types', items: ['int, float', 'str', 'list, dict', 'None'] },
    why: { title: 'Why Python ?', items: ['Readable, beginner-friendly', 'AI and data libraries', 'Great for scripts', 'Web backends too'] },
    footer: 'Indentation is the syntax!',
  },
  // One page per Fundamentals topic, in the same order as the lessons (content/fundamentals.ts links each
  // topic to its page). The outlines are the lessons' goals; the notes themselves come from the owner.
  pages: [
    pg('meet-python', 'Meet Python', 'What Python is used for', 'Run a file; the REPL', 'Variables, types and None', 'Strings and f-strings', 'Where Python differs from JavaScript'),
    pg('control-flow', 'Decisions, Loops & Functions', 'Indentation is the syntax', 'if, elif and else', 'for, range() and enumerate', 'Functions with def', 'try / except'),
    pg('collections', 'Lists, Dictionaries & Comprehensions', 'Lists: index, slice, change', 'Two names, one list', 'Dicts and .get()', 'Tuples and sets', 'Comprehensions and built-ins'),
    pg('packages-files', 'Modules, Packages & Files', 'import and the standard library', 'pip and PyPI', 'Virtual environments (and uv)', 'Files and JSON with with', 'Scripts with argparse'),
    pg('fastapi', 'Python on the Server', 'Routes in FastAPI', 'Typed path parameters', 'Pydantic request bodies', 'Status codes and HTTPException', 'httpx; Python for AI and data'),
    revision('list vs tuple', '== vs is', 'pip vs uv', 'FastAPI vs Express'),
  ],
});
