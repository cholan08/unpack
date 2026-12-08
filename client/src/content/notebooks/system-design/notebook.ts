import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'system-design',
  title: 'System Design',
  name: 'System Design',
  tagline: 'Designing for more users: scaling, caching, databases at scale, consistency, queues, reliability and case studies.',
  color: 'purple',
  pillar: 'backend',
  order: 70,
  cover: {
    big: 'SYSTEM DESIGN',
    full: 'System Design',
    cloud: ['Scale it,', 'keep it up,', 'keep it', 'simple'],
    art: {
      topLeft: iconArt('cloud', 'Scale', 'purple'),
      topRight: flowArt(['Users', 'Load balancer', 'App servers', 'DB + cache'], 'purple'),
      left: codeArt(['QPS ≈ 10,000', 'reads : writes = 9 : 1', 'p99 latency < 200 ms'], 'Estimate'),
      centre: hubArt('System', ['Scalability', 'Availability', 'Consistency', 'Latency'], 'box', 'purple'),
    },
    side: { title: 'Blocks', items: ['Load balancer', 'Cache', 'Queue', 'CDN'] },
    why: { title: 'Why System Design ?', items: ['A must for senior interviews', 'Build for millions of users', 'Understand trade-offs', 'Think like an architect'] },
    footer: 'Every choice is a trade-off!',
  },
  pages: [
    pg('approach', 'How to Approach a Design', 'Requirements: what it must do, and how well', 'Back-of-the-envelope estimates', 'Draw the boxes, then the data', 'Trade-offs, written down'),
    pg('scaling', 'Scalability', 'Vertical vs horizontal', 'Stateless services', 'Load balancers', 'Splitting into services: when, and when not'),
    pg('caching', 'Caching', 'Where to cache: client, CDN, app, DB', 'Eviction: LRU, LFU', 'Write-through vs write-back', 'Cache stampede'),
    pg('databases', 'Databases at Scale', 'Replication', 'Sharding and partition keys', 'Choosing SQL or NoSQL', 'Indexes'),
    pg('cap', 'Consistency & CAP', 'The CAP theorem', 'Strong vs eventual consistency', 'Quorums', 'PACELC, in one line'),
    pg('messaging', 'Queues & Events', 'Queues vs pub/sub', 'Async processing', 'Kafka, in one paragraph', 'The exactly-once myth'),
    pg('reliability', 'Availability & Reliability', 'Redundancy and failover', 'Rate limiting', 'Circuit breakers', 'SLA, SLO, SLI'),
    pg('case-studies', 'Case Studies: Todo, Cart, Chat', 'A todo app', 'A shopping cart', 'A chat app', 'What changes at 100× the users'),
    revision('Monolith vs microservices', 'SQL vs NoSQL', 'Strong vs eventual consistency'),
  ],
});
