import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'typescript',
  title: 'TypeScript',
  name: 'TypeScript',
  tagline: 'JavaScript with types: interfaces, unions, generics, utility types, and typing React and Node.',
  color: 'blue',
  pillar: 'frontend',
  order: 40,
  cover: {
    big: 'TS',
    full: 'TypeScript',
    cloud: ['JavaScript', 'with types:', 'bugs caught', 'before runtime'],
    art: {
      topLeft: iconArt('laptop', 'TS'),
      topRight: flowArt(['.ts file', 'tsc checks', '.js output', 'Runs anywhere']),
      left: codeArt(['let age: number = 21;', 'age = "21";', '// ✗ Type error'], 'Types'),
      centre: hubArt('Types', ['Primitives', 'Interfaces', 'Generics', 'Unions'], 'box'),
    },
    side: { title: 'Utility', items: ['Partial<T>', 'Pick<T, K>', 'Omit<T, K>', 'Record<K, V>'] },
    why: { title: 'Why TypeScript ?', items: ['Catch bugs early', 'Great autocomplete', 'Safer refactors', 'Industry standard'] },
    footer: 'If it compiles, it’s probably right!',
  },
  // One page per Fundamentals topic, in the same order as the lessons (content/fundamentals.ts links each
  // topic to its page). The outlines are the lessons' goals; the notes themselves come from the owner.
  pages: [
    pg('why-typescript', 'Why TypeScript', 'The bugs plain JavaScript lets through', 'Type annotations', 'Type inference', 'Types vanish when the code runs', 'What TypeScript costs'),
    pg('types', 'Types for Your Data', 'Object types: type and interface', 'Primitives, arrays and tuples', 'Optional and readonly fields', 'Unions and literal types', 'null, undefined, any and unknown'),
    pg('functions-narrowing', 'Typed Functions & Narrowing', 'Parameters and return types', 'Narrowing a union', 'Discriminated unions', 'Function types and callbacks', 'Generics'),
    pg('in-a-project', 'TypeScript in a Real Project', 'tsconfig and strict mode', 'Type-checking in the build', 'Types for packages and React props', 'Validating outside data (Zod)', 'Escape hatches: any, as, !'),
    revision('type vs interface', 'any vs unknown', 'as vs a real check', 'Stripping vs type-checking'),
  ],
});
