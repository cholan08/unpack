import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'mongodb',
  title: 'MongoDB',
  name: 'MongoDB',
  tagline: 'The document database behind MERN: CRUD, queries, data modelling, indexes, aggregation and Mongoose.',
  color: 'green',
  pillar: 'database',
  order: 20,
  cover: {
    big: 'MONGODB',
    full: 'MongoDB',
    cloud: ['Documents,', 'not rows:', 'data as', 'JSON'],
    art: {
      topLeft: iconArt('db', 'Mongo', 'green'),
      topRight: flowArt(['Database', 'Collection', 'Document', 'Field'], 'green'),
      left: codeArt(['db.users.find(', '  { age: { $gt: 20 } }', ')'], 'Query'),
      centre: hubArt('MongoDB', ['CRUD', 'Indexes', 'Aggregation', 'Replicas'], 'db', 'green'),
    },
    side: { title: 'CRUD', items: ['insertOne', 'find', 'updateOne', 'deleteOne'] },
    why: { title: 'Why MongoDB ?', items: ['Flexible schema', 'JSON end to end (MERN)', 'Scales horizontally', 'Quick to start'] },
    footer: 'Model data the way you read it!',
  },
  // One page per Fundamentals topic, in the same order as the lessons (content/fundamentals.ts links each
  // topic to its page). The outlines are the lessons' goals; the notes themselves come from the owner.
  pages: [
    pg('documents', 'Documents & Collections', 'Documents vs table rows', 'Databases, collections, documents', 'Nested objects and arrays', 'ObjectId and BSON types', 'The flexible schema: upside and danger'),
    pg('crud', 'CRUD & Queries', 'The four operations and their HTTP partners', 'Filters and query operators', 'Projection, sort and limit', '$set, $inc and $push', 'The empty filter that deletes everything'),
    pg('embed-reference', 'Embed vs Reference', 'What embedding gives you', 'The cost of copying shared data', 'Arrays that grow forever', 'Referencing, populate() and $lookup', 'A rule of thumb'),
    pg('indexes', 'Indexes', 'What a collection scan costs', 'What an index is', 'How an index scan finds matches', 'What indexes cost', 'Checking a query with explain()'),
    pg('mongoose', 'Mongoose Models', 'Why the raw driver isn’t enough', 'Schemas and models', 'Casting and validation', 'The update-validator gotcha', 'Hooks, methods and lean()'),
    pg('aggregation', 'The Aggregation Pipeline', 'Why find() isn’t enough', 'Stages in a pipeline', 'Grouping and counting', 'Joining with $lookup', 'Why stage order matters'),
    pg('transactions', 'Transactions', 'Writes that must happen together', 'Single-document writes are atomic', 'Overselling: two buyers, one item', 'Conditional updates', 'Multi-document transactions'),
    revision('SQL vs MongoDB', 'Embed vs reference', 'find vs aggregate', 'updateOne vs replaceOne'),
  ],
});
