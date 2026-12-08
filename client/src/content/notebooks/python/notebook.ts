import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'python',
  title: 'Python',
  name: 'Python 3',
  tagline: 'Python concept by concept: values, collections, decisions, loops, functions, errors, files, modules, objects and the basics of DSA.',
  color: 'green',
  pillar: 'backend',
  order: 40,
  cover: {
    big: 'PYTHON',
    full: 'Python 3',
    cloud: ['Understand', 'each concept,', 'then build', 'with it'],
    art: {
      topLeft: iconArt('laptop', 'Python', 'green'),
      topRight: flowArt(['Values', 'Control flow', 'Functions', 'Objects'], 'green'),
      left: codeArt(['def total(n, price=180):', '    return n * price', 'print(total(2))'], 'Function'),
      centre: hubArt('Python', ['Collections', 'Functions', 'Files', 'Classes'], 'box', 'green'),
    },
    side: { title: 'Types', items: ['int, float', 'str', 'list, dict', 'None'] },
    why: { title: 'Why Python ?', items: ['Readable, beginner-friendly', 'AI and data libraries', 'Great for scripts', 'Web backends too'] },
    footer: 'Indentation is the syntax!',
  },
  // One page per Fundamentals topic, in the same order (content/fundamentals.ts links each topic to its
  // page). The outlines are the topics' concepts; the notes themselves come from the owner.
  pages: [
    pg('variables-types', 'Variables & Data Types', 'A name bound to a value', 'int, float, str, bool, None', 'type() and isinstance()', 'Dynamic typing', 'Converting types', 'Mutable vs immutable'),
    pg('strings-numbers', 'Strings & Numbers', 'Arithmetic: / vs // vs %', 'Why floats are approximate', 'Indexing and slicing strings', 'f-strings', 'String methods', 'input() gives a string'),
    pg('collections', 'Lists, Tuples, Sets & Dictionaries', 'List vs tuple', 'Sets and membership', 'Dicts and .get()', 'Two names, one list', 'Comprehensions', 'Which one to choose'),
    pg('conditions', 'Conditions', 'Comparisons and bool', 'if, elif, else', 'and, or, not', 'Truthy and falsy', '== vs is', 'match / case'),
    pg('loops', 'Loops', 'for over any iterable', 'range()', 'while and its stop condition', 'break and continue', 'enumerate() and zip()', 'Looping over a dict'),
    pg('functions', 'Functions', 'def, parameters, arguments', 'return vs print', 'Defaults and keyword arguments', 'The mutable default trap', 'Scope', 'lambda, *args, **kwargs'),
    pg('exceptions', 'Exception Handling', 'Reading a traceback', 'try / except', 'Catch the specific one', 'else and finally', 'raise', 'Common built-in exceptions'),
    pg('files', 'File Handling', 'open() and modes', 'with', 'Reading all vs line by line', 'Encoding', 'pathlib', 'json and csv'),
    pg('modules-packages', 'Modules & Packages', 'import, from, as', 'The standard library', '__name__ == "__main__"', 'Packages', 'pip and PyPI', 'Virtual environments'),
    pg('oop', 'Object-Oriented Programming', 'Class vs object', '__init__ and self', 'Attributes and methods', 'Inheritance and super()', 'Special methods', 'dataclasses'),
    pg('dsa-basics', 'Basics of DSA', 'Data structure vs algorithm', 'Big-O', 'list vs set lookups', 'Stacks and queues', 'Linear vs binary search', 'Sorting and recursion'),
    revision('list vs tuple', '== vs is', 'return vs print', 'class vs object'),
  ],
});
