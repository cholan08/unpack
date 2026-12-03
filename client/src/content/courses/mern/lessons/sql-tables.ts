import { callout, chip, code, db, defineLesson, doc, field, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the CREATE TABLE on the left, the table it makes on the right ---------- */
const asTable = (head: string[], rows: (string | number | null)[][]) => {
  const cells = [head, ...rows.map((r) => r.map((c) => (c === null ? 'NULL' : String(c))))];
  const w = head.map((_, i) => Math.max(...cells.map((r) => r[i].length)));
  const line = (r: string[]) => r.map((c, i) => c.padEnd(w[i])).join(' | ');
  return [line(head), w.map((n) => '-'.repeat(n)).join('-+-'), ...cells.slice(1).map(line)].join('\n');
};
const create = (src: string, hl: number[] = [], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(270, 300, src, { file: 'schema.sql', lang: 'sql', w: 440, hl }), ...o }) as NodeSpec;
const grid = (title: string, head: string[], rows: (string | number | null)[][], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...code(760, 300, asTable(head, rows), { file: title, lang: 'text', w: 380 }), ...o }) as NodeSpec;
const makes = { links: [link('sql', 'tbl', { tone: 'data', label: 'creates' })] };

const productsSql = `CREATE TABLE products (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name     text NOT NULL,
  price    numeric(10, 2) NOT NULL CHECK (price >= 0),
  category text NOT NULL DEFAULT 'bread',
  in_stock boolean NOT NULL DEFAULT true
);`;
/** The same table for the scene, with the long id line shortened so it fits the panel. */
const productsScene = productsSql.replace('integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY', 'integer … PRIMARY KEY');
const rows: (string | number | null)[][] = [
  [1, 'Sourdough', '180.00', 'bread', 'true'],
  [2, 'Rye', '160.00', 'bread', 'true'],
  [3, 'Croissant', '90.00', 'pastry', 'false'],
];

export default defineLesson({
  goals: [
    { text: 'Tables, columns and rows', step: 1 },
    { text: 'Column types', step: 2 },
    { text: 'Primary keys', step: 3 },
    { text: 'Constraints that keep bad data out', step: 5 },
    { text: 'Changing a table safely: migrations', step: 7 },
  ],
  steps: [
    {
      short: 'A table',
      beat: 'setup',
      title: 'A table is a grid with fixed columns',
      body: [
        'In a relational database, each kind of thing gets a **table**: `products`, `customers`, `orders`. Each **column** is one fact with a fixed type (`name` is text, `price` is a number); each **row** is one thing — one product.',
        'You describe the table once, in SQL, and the database holds every row to that description. That description is the **schema**.',
      ],
      code: { file: 'schema.sql', lang: 'sql', code: productsSql, hl: [1] },
      scene: { nodes: { sql: create(productsScene), tbl: grid('products', ['id', 'name', 'price', 'category', 'in_stock'], rows) }, ...makes },
    },
    {
      short: 'Types',
      beat: 'technique',
      title: 'Every column has a type',
      body: [
        'The type says what a column may hold and how it’s compared and sorted. A handful cover most apps: `integer` or `bigint` for counts and ids, `text` for strings, `numeric(10, 2)` for exact decimals like prices, `boolean`, `date`, and `timestamptz` for moments in time.',
        'Postgres also has `jsonb` (a JSON document in a column) and `uuid`. Names vary a little between databases — SQLite is the most relaxed about types.',
      ],
      detail: [
        table(['Type (Postgres)', 'For'], ['`integer` / `bigint`', 'whole numbers, ids, counts'], ['`text`', 'any string'], ['`numeric(10, 2)`', 'money and exact decimals'], ['`boolean`', 'true / false'], ['`date`', 'a calendar day'], ['`timestamptz`', 'a moment (stored in UTC)'], ['`jsonb`', 'flexible JSON data'], ['`uuid`', 'random unique ids']),
        callout('mistake', 'Storing money as a floating-point number (`real`, `double`): 0.1 + 0.2 isn’t exactly 0.3, and pennies go missing. Use `numeric`, or store whole paise/cents in an `integer`.'),
        keys('Pick the type for the data’s meaning; money is never a float.'),
      ],
      scene: {
        nodes: {
          sql: create(productsScene, [3, 4, 5, 6]),
          tbl: doc(760, 300, 'column types', [field('id', 'integer'), field('name', 'text'), field('price', 'numeric(10, 2)', { hl: true }), field('category', 'text'), field('in_stock', 'boolean')], { w: 300 }),
        },
        ...makes,
      },
    },
    {
      short: 'Primary key',
      beat: 'technique',
      title: 'Every row needs an identity: the primary key',
      body: [
        'Two products might share a name; you still need to point at exactly one. The [[primary-key|primary key]] is a column (or set of columns) whose value is **unique and never empty** for every row. Other tables use it to refer to the row.',
        'Usually it’s a number the database hands out — `GENERATED ALWAYS AS IDENTITY` in Postgres, `INTEGER PRIMARY KEY` in SQLite — or a random `uuid`, which is handy when ids appear in URLs and shouldn’t be guessable.',
      ],
      code: { file: 'schema.sql', lang: 'sql', code: `-- Postgres: the database counts for you\nid integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY\n\n-- SQLite\nid INTEGER PRIMARY KEY\n\n-- random, unguessable\nid uuid PRIMARY KEY DEFAULT gen_random_uuid()`, hl: [2] },
      detail: [keys('Primary key = unique + not null; one per table.', 'Let the database generate it.')],
      scene: { nodes: { sql: create(productsScene, [2]), tbl: grid('products', ['id', 'name', 'price'], rows.map((r) => r.slice(0, 3)), { hl: [3, 4, 5] }), pk: chip(760, 470, 'id: unique, never NULL', { tone: 'data', icon: 'key' }) }, links: [...makes.links, link('tbl', 'pk', { style: 'dashed', arrow: false })] },
    },
    {
      short: 'Bad data',
      beat: 'problem',
      title: 'Without rules, bad data gets in',
      body: [
        'A `customers` table with columns `name text` and `email text` accepts anything: a customer with no name, the same email twice, an email of `\'banana\'`. Your app’s checks miss a case one day — a bug, a script, a hurried manual fix — and the database quietly stores it.',
        'Bad data is far harder to fix later than to block now.',
      ],
      check: {
        q: 'A `customers` table has `email text` and no other rules on that column. Two people sign up with the same email. What does the database do?',
        options: ['Rejects the second sign-up', 'Stores both — nothing says emails must be unique', 'Merges them into one row', 'Overwrites the first'],
        answer: 1,
        explain: 'A database enforces only the rules you declare. Without a `UNIQUE` constraint, duplicate emails are perfectly valid rows — and logging in by email becomes ambiguous.',
      },
      scene: {
        nodes: {
          sql: create(`CREATE TABLE customers (\n  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name  text,\n  email text\n);`, [3, 4]),
          tbl: grid('customers', ['id', 'name', 'email'], [[1, 'Ravi', 'ravi@mail.com'], [2, null, 'ravi@mail.com'], [3, 'Mira', 'banana']], { state: 'error' }),
        },
        ...makes,
      },
    },
    {
      short: 'Constraints',
      beat: 'solution',
      title: 'Constraints: rules the database enforces',
      body: [
        '[[constraint|Constraints]] are rules on columns that the database checks on **every** write, from any program. `NOT NULL` — must have a value. `UNIQUE` — no two rows the same. `CHECK (price >= 0)` — any condition you like. `DEFAULT` — the value to use when none is given.',
        'A write that breaks a rule fails with an error your server can turn into a friendly message (“that email is already registered”).',
      ],
      code: { file: 'schema.sql', lang: 'sql', code: `CREATE TABLE customers (\n  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name       text NOT NULL,\n  email      text NOT NULL UNIQUE,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\n\nINSERT INTO customers (name, email) VALUES ('Ravi', 'ravi@mail.com');  -- ok\nINSERT INTO customers (name, email) VALUES ('R', 'ravi@mail.com');\n-- ERROR: duplicate key value violates unique constraint`, hl: [3, 4, 5], err: [10] },
      detail: [table(['Constraint', 'Means'], ['`NOT NULL`', 'a value is required'], ['`UNIQUE`', 'no duplicates in this column'], ['`CHECK (…)`', 'the condition must be true'], ['`DEFAULT …`', 'used when no value is given'], ['`PRIMARY KEY`', 'UNIQUE + NOT NULL, the row’s identity'], ['`REFERENCES`', 'must match a row in another table (next lessons)']), keys('Constraints guard the data from every program, not just yours.')],
      scene: {
        nodes: {
          sql: create(`CREATE TABLE customers (\n  id    … PRIMARY KEY,\n  name  text NOT NULL,\n  email text NOT NULL UNIQUE\n);`, [3, 4]),
          tbl: grid('customers', ['id', 'name', 'email'], [[1, 'Ravi', 'ravi@mail.com'], [2, 'Mira', 'mira@mail.com']], { state: 'ok' }),
          no: chip(760, 480, 'duplicate email → rejected', { tone: 'danger', icon: 'ban' }),
        },
        links: [...makes.links, link('no', 'tbl', { tone: 'danger', state: 'error' })],
      },
    },
    {
      short: 'NULL',
      beat: 'insight',
      title: 'NULL means “unknown”, not zero or empty',
      body: [
        '`NULL` is a special marker for a missing value — different from `0` and from `\'\'`. It behaves strangely on purpose: comparing anything with an unknown gives unknown, so `NULL = NULL` is **not** true. You test for it with `IS NULL` and `IS NOT NULL`.',
        'Use `NOT NULL` wherever a value must exist; allow `NULL` only where “we don’t know” is a real answer (a delivery date not set yet).',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT * FROM orders WHERE delivered_at = NULL;     -- ❌ never matches\nSELECT * FROM orders WHERE delivered_at IS NULL;    -- ✅ not delivered yet`, err: [1], hl: [2] },
      scene: { nodes: { sql: create(`-- unknown ≠ 0 ≠ ''\nSELECT NULL = NULL;   -- NULL (not true)\nSELECT NULL IS NULL;  -- true`, [3]), tbl: grid('orders', ['id', 'delivered_at'], [[1, '2026-12-01'], [2, null], [3, null]]) }, ...makes },
    },
    {
      short: 'Migrations',
      beat: 'technique',
      title: 'Changing a table: ALTER TABLE and migrations',
      body: [
        'Tables change as the product grows. `ALTER TABLE products ADD COLUMN description text;` adds a column to a table that already holds rows. Run by hand, though, changes drift: your laptop, a teammate’s and production end up with different schemas.',
        'So teams write each change as a **migration** — a small, numbered SQL file kept in Git — and a tool runs the ones a database hasn’t had yet. Drizzle, Prisma and Knex all do this for Node; Supabase and Rails have their own.',
      ],
      code: { file: 'migrations/0003_add_description.sql', lang: 'sql', code: `ALTER TABLE products ADD COLUMN description text;\nALTER TABLE products ADD COLUMN gluten_free boolean NOT NULL DEFAULT false;`, hl: [1, 2] },
      detail: [callout('warn', 'Adding a `NOT NULL` column to a table that has rows needs a `DEFAULT` (or a backfill first) — otherwise the existing rows break the rule and the change fails.'), walk(['0001_create_products.sql', 'the first table'], ['0002_create_customers.sql', 'the next'], ['0003_add_description.sql', 'a change — run once on every database']), keys('Every schema change is a migration file in Git.')],
      scene: {
        nodes: {
          m1: chip(250, 190, '0001_create_products.sql', { tone: 'ok', icon: 'file' }),
          m2: chip(250, 300, '0002_create_customers.sql', { tone: 'ok', icon: 'file' }),
          m3: chip(250, 410, '0003_add_description.sql', { tone: 'data', icon: 'file', state: 'active' }),
          dev: db(760, 190, 'your laptop', { items: ['0001 ✓ 0002 ✓ 0003 ✓'], tone: 'data', w: 220 }),
          prod: db(760, 420, 'production', { items: ['0001 ✓ 0002 ✓ 0003 …'], tone: 'data', w: 220 }),
        },
        links: [link('m3', 'dev', { tone: 'data' }), link('m3', 'prod', { tone: 'data', state: 'active' })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Design the customers table',
      body: [
        'In `sqlite3 bakery.db` or a Supabase/Neon SQL editor: create a `customers` table with an id, a required name, a required unique email, a phone that may be empty, and a `created_at` that fills itself in. Then insert two customers — and try a third with a duplicate email and read the error.',
        'Finally, add a column with `ALTER TABLE`.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for a schema, then check every column: is the type right (no floats for money)? Is `NOT NULL` on everything required? Is `UNIQUE` on emails and usernames? AI often leaves constraints out.' },
      code: { file: 'schema.sql', lang: 'sql', code: `CREATE TABLE customers (\n  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name       text NOT NULL,\n  email      text NOT NULL UNIQUE,\n  phone      text,\n  created_at timestamptz NOT NULL DEFAULT now()\n);`, hl: [3, 4, 6] },
      scene: { nodes: { sql: create(`CREATE TABLE customers (…);\nINSERT INTO customers …;\nALTER TABLE customers ADD COLUMN …;`), tbl: grid('customers', ['id', 'name', 'email', 'phone'], [[1, 'Ravi', 'ravi@mail.com', null], [2, 'Mira', 'mira@mail.com', '98…']], { state: 'ok' }) }, ...makes },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Tables, rows and keys',
      body: [
        'A {data:table} has fixed, typed columns and one row per thing; the schema describes it. Pick types by meaning — `numeric` or integer cents for money, `timestamptz` for moments. Every row has a {data:primary key}, usually generated.',
        '{data:Constraints} — `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT` — keep bad data out no matter which program writes. `NULL` means unknown: test it with `IS NULL`. Change tables with migrations kept in Git.',
      ],
      scene: { nodes: { sql: create(productsScene), tbl: grid('products', ['id', 'name', 'price', 'category', 'in_stock'], rows) }, ...makes },
    },
  ],
});
