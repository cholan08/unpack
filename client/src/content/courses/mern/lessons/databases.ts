import { box, callout, chip, code, db, defineLesson, doc, field, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the app on the left, what it stores in on the right ---------- */
const app = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(180, 300, 'Your server', { sub: 'Express, many requests', icon: 'server', tone: 'server', w: 230 }), ...o }) as NodeSpec;
const asTable = (head: string[], rows: (string | number | null)[][]) => {
  const cells = [head, ...rows.map((r) => r.map((c) => (c === null ? 'NULL' : String(c))))];
  const w = head.map((_, i) => Math.max(...cells.map((r) => r[i].length)));
  const line = (r: string[]) => r.map((c, i) => c.padEnd(w[i])).join(' | ');
  return [line(head), w.map((n) => '-'.repeat(n)).join('-+-'), ...cells.slice(1).map(line)].join('\n');
};
const products = asTable(['id', 'name', 'price', 'category'], [[1, 'Sourdough', 180, 'bread'], [2, 'Rye', 160, 'bread'], [3, 'Croissant', 90, 'pastry']]);

export default defineLesson({
  goals: [
    { text: 'Why a file isn’t enough', step: 1 },
    { text: 'What a database gives you', step: 3 },
    { text: 'Tables (SQL) and documents (NoSQL)', step: 4 },
    { text: 'Choose between SQL and NoSQL', step: 7 },
    { text: 'Where a database runs', step: 8 },
  ],
  steps: [
    {
      short: 'A file?',
      beat: 'problem',
      title: 'Why not just save everything in a JSON file?',
      body: [
        'Your server could keep orders in `orders.json`: read it, add one, write it back. It works — for one person. Then two customers order at the same moment: both read the file, both add their order, both write it back, and **one order vanishes**.',
        'And more: every search reads the whole file, a crash halfway through a write can leave it broken, and anything that can open the file can read everything in it.',
      ],
      code: { file: 'orders.js', lang: 'js', code: `const orders = JSON.parse(await readFile('orders.json', 'utf8'));\norders.push(newOrder);\nawait writeFile('orders.json', JSON.stringify(orders));\n// two requests at once → the second write wipes the first`, err: [4] },
      scene: {
        nodes: {
          a: box(170, 200, 'Request A', { sub: 'Ravi orders rye', icon: 'browser', tone: 'client', w: 220 }),
          b: box(170, 400, 'Request B', { sub: 'Mira orders sourdough', icon: 'browser', tone: 'client', w: 220 }),
          file: box(720, 300, 'orders.json', { sub: 'Mira’s order wiped Ravi’s', icon: 'file', tone: 'danger', w: 260, state: 'error' }),
        },
        links: [link('a', 'file', { tone: 'client' }), link('b', 'file', { tone: 'danger' })],
        flows: [flow(['a', 'file'], { kind: 'data', label: 'read, add, write', every: 3.2 }), flow(['b', 'file'], { kind: 'err', label: 'read, add, write', every: 3.2, offset: 0.4 })],
      },
    },
    {
      short: 'A database',
      beat: 'solution',
      title: 'A database is a program built to keep data safe',
      body: [
        'A **database** (strictly, a database management system) is a separate program that owns the data. Your server never touches the files; it sends **queries** — “save this order”, “find Ravi’s orders” — over a connection, and the database does the work safely, for every client at once.',
        'You connect with a **connection string** (host, port, user, password, database name), kept in `.env` like any secret.',
      ],
      code: { file: '.env', lang: 'bash', code: `DATABASE_URL=postgres://bakery:s3cret@localhost:5432/bakery\nMONGODB_URI=mongodb+srv://bakery:s3cret@cluster0.example.mongodb.net/bakery`, hl: [1] },
      scene: {
        nodes: { app: app(), db: db(760, 300, 'Database', { items: ['orders', 'products', 'customers'], tone: 'data', w: 220 }) },
        links: [link('app', 'db', { tone: 'data', label: 'queries' })],
        flows: [flow(['app', 'db'], { kind: 'req', label: 'INSERT order', back: 'res', backLabel: 'saved', every: 3.8 }), flow(['app', 'db'], { kind: 'req', label: 'find orders', back: 'res', backLabel: 'rows', every: 3.8, offset: 1.4 })],
      },
    },
    {
      short: 'What you get',
      beat: 'technique',
      title: 'What a database gives you',
      body: [
        'Every serious database gives you the same core promises. **Safe concurrent writes**: thousands of clients at once, nothing lost. **Transactions**: several changes happen together or not at all. **Durability**: once it says “saved”, a crash doesn’t lose it. **Fast lookups** with indexes, without reading everything.',
        'Plus **rules** (no order without a customer, no duplicate emails), **access control** (who can read what) and **backups**. A file gives you none of that.',
      ],
      detail: [table(['Need', 'Database feature'], ['two writes at once', 'concurrency control'], ['all-or-nothing changes', 'transactions'], ['survive a crash', 'durability (write-ahead log)'], ['find one row fast', 'indexes'], ['no bad data', 'constraints / schemas'], ['who may read it', 'users and permissions']), keys('Concurrency, transactions, durability, indexes, rules — the reasons databases exist.')],
      scene: {
        nodes: {
          db: db(500, 300, 'Database', { items: ['transactions', 'indexes', 'constraints', 'backups'], tone: 'data', w: 240 }),
          c1: chip(170, 170, 'safe concurrent writes', { tone: 'ok' }),
          c2: chip(830, 170, 'all or nothing', { tone: 'ok' }),
          c3: chip(170, 430, 'fast lookups', { tone: 'ok' }),
          c4: chip(830, 430, 'survives crashes', { tone: 'ok' }),
        },
        links: [link('db', 'c1', { arrow: false }), link('db', 'c2', { arrow: false }), link('db', 'c3', { arrow: false }), link('db', 'c4', { arrow: false })],
      },
    },
    {
      short: 'SQL',
      beat: 'technique',
      title: 'Relational databases: tables, rows and SQL',
      body: [
        '**Relational** databases store data in **tables**: fixed columns, one row per thing. Related tables point at each other by id — an order row holds a `customer_id`. You ask questions in **SQL** (Structured Query Language), the same language across PostgreSQL, MySQL, SQLite and SQL Server.',
        'The shape is decided up front (the **schema**), and the database enforces it. That strictness is the point: bad data can’t get in.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT name, price\nFROM products\nWHERE category = 'bread'\nORDER BY price;` },
      scene: {
        nodes: {
          app: app(),
          t: code(700, 300, products, { file: 'products (PostgreSQL)', lang: 'text', w: 390 }),
        },
        links: [link('app', 't', { tone: 'data', label: 'SQL' })],
        flows: [flow(['app', 't'], { kind: 'req', label: 'SELECT …', back: 'res', backLabel: 'rows', every: 4 })],
      },
    },
    {
      short: 'NoSQL',
      beat: 'technique',
      title: 'Document databases: JSON-like documents',
      body: [
        '**Document** databases like MongoDB store each thing as a [[document|document]] — a JSON-like object — in a **collection**. Documents can nest (an order holding its items) and don’t all need the same fields.',
        'They feel natural from JavaScript: what you store looks like the objects in your code. The flexibility is the trade-off: the database checks less, so your code (or a schema library like Mongoose) has to keep the shape consistent.',
      ],
      scene: {
        nodes: {
          app: app(),
          d: doc(700, 300, 'orders (MongoDB)', [field('_id', 'ObjectId("…")'), field('customer', '"Ravi"'), field('items', '[ { name: "Rye", qty: 2 } ]', { hl: true }), field('total', '320')], { w: 360 }),
        },
        links: [link('app', 'd', { tone: 'data', label: 'find()' })],
        flows: [flow(['app', 'd'], { kind: 'req', label: 'insertOne', back: 'res', backLabel: 'ok', every: 4 })],
      },
    },
    {
      short: 'Other kinds',
      beat: 'technique',
      title: 'Other kinds, for special jobs',
      body: [
        'A few more kinds solve one job very well. **Key–value** stores like Redis keep data in memory for caches, sessions and rate limits. **Search engines** like Meilisearch or Elasticsearch rank text matches. **Vector** search (for AI features) finds “similar meaning” — often as an extension inside Postgres (pgvector) rather than a separate database.',
        'Most products start with **one** main database and add these only when a real need appears.',
      ],
      detail: [table(['Kind', 'Example', 'Good at'], ['Relational', 'PostgreSQL, MySQL, SQLite', 'related data, reports, rules'], ['Document', 'MongoDB, Firestore', 'flexible, nested records'], ['Key–value', 'Redis / Valkey', 'caches, sessions, counters'], ['Search', 'Meilisearch, Elasticsearch', 'ranked text search'], ['Vector', 'pgvector, Pinecone', 'similarity search for AI'])],
      scene: {
        nodes: {
          app: app(),
          main: db(560, 190, 'Main database', { items: ['Postgres or MongoDB'], tone: 'data', w: 220 }),
          kv: chip(560, 380, 'Redis: cache, sessions', { tone: 'warn', icon: 'bolt' }),
          s: chip(830, 470, 'search, vectors — later', { tone: 'neutral', icon: 'search' }),
        },
        links: [link('app', 'main', { tone: 'data' }), link('app', 'kv', { tone: 'warn', style: 'dashed' }), link('kv', 's', { style: 'dashed', arrow: false })],
      },
    },
    {
      short: 'Choose',
      beat: 'tradeoff',
      title: 'SQL or NoSQL?',
      body: [
        'For most products, a relational database is the safe default: data almost always has relationships (customers, orders, products, payments), and you will want reports that combine them. PostgreSQL in particular handles JSON columns too, when part of your data is flexible.',
        'A document database fits well when records are self-contained and change shape often, or when your team thinks in JSON. This course’s home stack uses MongoDB — and teaches SQL first, because every database is described in its terms.',
      ],
      check: {
        q: 'A shop has customers, products, orders, refunds and monthly sales reports that combine all of them. What’s the sensible default?',
        options: ['A relational (SQL) database — lots of relationships and reports', 'A key–value store like Redis', 'A JSON file per customer', 'A search engine'],
        answer: 0,
        explain: 'Heavily related data and reports that join it are what relational databases do best. A document database could work, but you’d be rebuilding relationships in your code; Redis and search engines are add-ons, not the main store.',
      },
      detail: [table(['', 'Relational (SQL)', 'Document (NoSQL)'], ['Shape', 'fixed columns, enforced', 'flexible documents'], ['Relationships', 'joins, foreign keys', 'embed, or reference by id'], ['Strengths', 'consistency, reports', 'nested data, quick changes'], ['Examples', 'PostgreSQL, MySQL, SQLite', 'MongoDB, Firestore']), keys('Default: relational. Document databases when data is self-contained and changes shape.', 'Both work for most apps; the data’s shape decides.')],
      scene: {
        nodes: {
          sql: db(270, 300, 'PostgreSQL', { items: ['customers', 'orders', 'products'], tone: 'data', w: 220 }),
          nosql: db(730, 300, 'MongoDB', { items: ['orders { items: […] }'], tone: 'data', w: 240 }),
        },
        links: [],
      },
    },
    {
      short: 'Where',
      beat: 'technique',
      title: 'Where the database runs',
      body: [
        'Three common setups. **On your laptop**: install it, or run it in Docker — fine for development. **Managed** (most production apps): a provider runs, backs up and updates it for you, and gives you a connection string — Supabase and Neon for Postgres, MongoDB Atlas for MongoDB, all with free tiers. **In a file**: SQLite, which needs no server at all.',
        'The database is reached only by your **server**, never straight from the browser — otherwise anyone could read or change everything.',
      ],
      detail: [callout('warn', 'Never put a database connection string in frontend code: everything sent to the browser is public. The browser talks to your API; your API talks to the database.'), walk(['Browser', 'calls your API'], ['Your server', 'holds DATABASE_URL in .env, runs queries'], ['Database', 'only accepts connections from your server'])],
      scene: {
        nodes: {
          web: box(150, 300, 'Browser', { icon: 'browser', tone: 'client', w: 170 }),
          app: box(470, 300, 'Your server', { sub: 'DATABASE_URL in .env', icon: 'server', tone: 'server', w: 240 }),
          db: db(810, 300, 'Managed database', { items: ['Supabase / Neon', 'MongoDB Atlas'], tone: 'data', w: 220 }),
        },
        links: [link('web', 'app', { tone: 'client' }), link('app', 'db', { tone: 'data' })],
        flows: [flow(['web', 'app', 'db'], { kind: 'req', label: ['GET /api/orders', 'query'], back: 'res', every: 4.4 })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Talk to a real database',
      body: [
        'The quickest real database is SQLite. On macOS, `sqlite3` is already installed; on Linux install it with your package manager (`sudo apt install sqlite3`); on Windows, download it from sqlite.org. Run `sqlite3 bakery.db`, and you can type SQL straight away — the next lessons give you plenty to try.',
        'Or create a free Postgres database on Supabase or Neon and use its built-in SQL editor in the browser.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask “should this app use SQL or a document database?” and describe your data. A good answer talks about the data’s shape and relationships; a weak one just names whatever is popular.' },
      code: { file: 'terminal', lang: 'bash', code: `$ sqlite3 bakery.db\nsqlite> CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);\nsqlite> INSERT INTO products (name, price) VALUES ('Rye', 160);\nsqlite> SELECT * FROM products;\n1|Rye|160`, hl: [2, 4] },
      scene: { nodes: { app: app({ label: 'sqlite3', sub: 'a database in a file' }), t: code(700, 300, asTable(['id', 'name', 'price'], [[1, 'Rye', 160]]), { file: 'bakery.db', lang: 'text', w: 300 }) }, links: [link('app', 't', { tone: 'data' })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'What a database is',
      body: [
        'A file breaks as soon as two requests write at once. A {data:database} is a separate program that owns the data and answers queries safely: concurrent writes, transactions, durability, indexes, rules, permissions, backups.',
        '{data:Relational} databases use tables and SQL (PostgreSQL, MySQL, SQLite) — the sensible default for related data. {data:Document} databases (MongoDB) store flexible JSON-like documents. Run it locally, managed (Supabase, Neon, Atlas) or as a file (SQLite) — and only ever reach it from your server.',
      ],
      scene: { nodes: { app: app(), db: db(760, 300, 'Database', { items: ['orders', 'products', 'customers'], tone: 'data', w: 220 }) }, links: [link('app', 'db', { tone: 'data' })] },
    },
  ],
});
