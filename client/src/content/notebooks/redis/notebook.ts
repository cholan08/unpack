import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'redis',
  title: 'Redis',
  name: 'Redis & Caching',
  tagline: 'Data in memory: Redis data types, caching patterns, eviction, persistence, pub/sub, queues and using it from Node.',
  color: 'pink',
  pillar: 'database',
  order: 30,
  cover: {
    big: 'REDIS',
    full: 'Redis & Caching',
    cloud: ['Data in', 'memory:', 'answers in', 'microseconds'],
    art: {
      topLeft: iconArt('db', 'Redis', 'pink'),
      topRight: flowArt(['App', 'Cache hit?', 'Redis', 'Database'], 'pink'),
      left: codeArt(['SET user:1 "Asha"', 'GET user:1', 'EXPIRE user:1 60'], 'Commands'),
      centre: hubArt('Redis', ['Cache', 'Sessions', 'Queues', 'Leaderboards'], 'db', 'pink'),
    },
    side: { title: 'Types', items: ['String', 'Hash', 'List', 'Sorted set'] },
    why: { title: 'Why Redis ?', items: ['Makes apps much faster', 'Takes load off the DB', 'Simple, powerful structures', 'Used almost everywhere'] },
    footer: 'The fastest query is the one you skip!',
  },
  pages: [
    pg('introduction', 'What Redis Is', 'An in-memory key-value store', 'Why it is fast', 'Use cases', 'Licence and forks (Valkey)'),
    pg('data-types', 'Data Types', 'Strings and counters', 'Hashes', 'Lists and sets', 'Sorted sets'),
    pg('caching', 'Caching Patterns', 'Cache-aside', 'Write-through and write-behind', 'TTL and expiry', 'Invalidation'),
    pg('eviction', 'Expiry, Memory & Eviction', 'maxmemory', 'Eviction policies: LRU, LFU, TTL', 'Naming keys', 'Big keys'),
    pg('persistence', 'Persistence', 'RDB snapshots', 'AOF log', 'Durability trade-offs', 'Replicas, in one line'),
    pg('pubsub-streams', 'Pub/Sub, Streams & Queues', 'Publish / subscribe', 'Streams and consumer groups', 'Job queues (BullMQ)', 'Rate limiting with Redis'),
    pg('node', 'Redis from Node', 'Connecting a client', 'Caching an Express route', 'Sessions in Redis', 'Managed Redis services'),
    revision('Redis vs database', 'RDB vs AOF', 'Cache-aside vs write-through'),
  ],
});
