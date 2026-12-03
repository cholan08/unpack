import { callout, chip, choice, code, defineLesson, defineSandbox, flow, keys, link, table } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

const asTable = (head: string[], rows: (string | number | null)[][]) => {
  const cells = [head, ...rows.map((r) => r.map((c) => (c === null ? 'NULL' : String(c))))];
  const w = head.map((_, i) => Math.max(...cells.map((r) => r[i].length)));
  const line = (r: string[]) => r.map((c, i) => c.padEnd(w[i])).join(' | ');
  const out = [line(head), w.map((n) => '-'.repeat(n)).join('-+-'), ...cells.slice(1).map(line)];
  if (!rows.length) out.push('(0 rows)');
  return out.join('\n');
};

/* ---------- the data: customers, and orders that point at them ---------- */
const CUSTOMERS: [number, string][] = [
  [1, 'Ravi'],
  [2, 'Mira'],
  [3, 'Sam'],
];
const ORDERS: [number, number, string][] = [
  [10, 1, 'Rye'],
  [11, 1, 'Sourdough'],
  [12, 2, 'Croissant'],
];

/* ---------- layout: two tables on the left, the result on the right ---------- */
const customers = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(230, 170, asTable(['id', 'name'], CUSTOMERS), { file: 'customers', lang: 'text', w: 250 }), ...o }) as NodeSpec;
const orders = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(230, 440, asTable(['id', 'customer_id', 'item'], ORDERS), { file: 'orders', lang: 'text', w: 330 }), ...o }) as NodeSpec;
const result = (sql: string, head: string[], rows: (string | number | null)[][], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...code(730, 300, `${sql}\n\n${asTable(head, rows)}`, { file: `result · ${rows.length} row${rows.length === 1 ? '' : 's'}`, lang: 'sql', w: 430 }), ...o }) as NodeSpec;
const joined = (sql: string, head: string[], rows: (string | number | null)[][], o: Partial<NodeSpec> = {}): Scene => ({
  nodes: { c: customers(), o: orders(), r: result(sql, head, rows, o) },
  links: [link('o', 'c', { tone: 'data', label: 'customer_id → id' }), link('c', 'r', { tone: 'data' }), link('o', 'r', { tone: 'data' })],
  flows: [flow(['o', 'c'], { kind: 'data', label: 'match', every: 3.8 })],
});

function join(kind: 'inner' | 'left', onlyMissing: boolean) {
  const rows: (string | number | null)[][] = [];
  for (const [cid, name] of CUSTOMERS) {
    const mine = ORDERS.filter((o) => o[1] === cid);
    if (mine.length) mine.forEach((o) => rows.push([name, o[0], o[2]]));
    else if (kind === 'left') rows.push([name, null, null]);
  }
  return onlyMissing ? rows.filter((r) => r[1] === null) : rows;
}
const sqlOf = (kind: 'inner' | 'left', onlyMissing: boolean) =>
  `SELECT c.name, o.id, o.item\nFROM customers c\n${kind === 'left' ? 'LEFT JOIN' : 'JOIN'} orders o ON o.customer_id = c.id${onlyMissing ? '\nWHERE o.id IS NULL' : ''};`;

const sandbox = defineSandbox({
  intro: 'Switch the join, and add a filter for customers with no orders.',
  controls: [
    choice('kind', 'Join', [
      ['inner', 'JOIN (inner)'],
      ['left', 'LEFT JOIN'],
    ]),
    choice('missing', 'Filter', [
      ['all', 'none'],
      ['missing', 'WHERE o.id IS NULL'],
    ]),
  ],
  compute: (v) => {
    const kind = v.kind as 'inner' | 'left';
    const missing = v.missing === 'missing';
    const rows = join(kind, missing);
    return {
      scene: joined(sqlOf(kind, missing), ['name', 'id', 'item'], rows),
      metrics: { rows: rows.length },
      note:
        kind === 'inner'
          ? missing
            ? 'An inner join never produces NULL order columns — Sam was dropped before the WHERE ran — so this finds **nobody**. Finding “customers with no orders” needs a LEFT JOIN.'
            : '**3 rows**: only customers that have orders. Sam has none, so he doesn’t appear at all.'
          : missing
            ? '**1 row: Sam** — the LEFT JOIN kept him with NULLs, and `IS NULL` keeps exactly those rows. The standard way to find “things with no …”.'
            : '**4 rows**: every customer, with their orders — and Sam once, with NULLs where an order would be.',
      tone: kind === 'inner' && missing ? 'warn' : 'ok',
    };
  },
});

export default defineLesson({
  metrics: [{ id: 'rows', label: 'Rows returned' }],
  goals: [
    { text: 'Why data is split into tables', step: 1 },
    { text: 'Foreign keys link and protect', step: 3 },
    { text: 'One-to-many and many-to-many', step: 4 },
    { text: 'INNER JOIN vs LEFT JOIN', step: 6 },
    { text: 'When to denormalise', step: 8 },
  ],
  steps: [
    {
      short: 'One big table',
      beat: 'problem',
      title: 'One big table repeats everything',
      body: [
        'Put orders and customers in one table and every order repeats the customer’s name, email and address. Ravi changes his email: now you must update it in twenty rows — miss one and the data disagrees with itself. Delete his last order and you’ve deleted Ravi.',
        'Repeated data is a bug waiting to happen.',
      ],
      code: { file: 'orders_flat', lang: 'text', code: asTable(['order', 'name', 'email', 'item'], [[10, 'Ravi', 'ravi@mail.com', 'Rye'], [11, 'Ravi', 'ravi@old.com', 'Sourdough'], [12, 'Mira', 'mira@mail.com', 'Croissant']]), err: [4] },
      scene: {
        nodes: { flat: code(500, 300, asTable(['order', 'name', 'email', 'item'], [[10, 'Ravi', 'ravi@mail.com', 'Rye'], [11, 'Ravi', 'ravi@old.com', 'Sourdough'], [12, 'Mira', 'mira@mail.com', 'Croissant']]), { file: 'orders (everything in one table)', lang: 'text', w: 520, err: [4], state: 'error' }) },
      },
    },
    {
      short: 'Split',
      beat: 'solution',
      title: 'Split into tables; link them by id',
      body: [
        'Store each fact **once**: customers in `customers`, orders in `orders`. Each order holds the customer’s id in a `customer_id` column — a [[foreign-key|foreign key]]. Ravi’s email lives in exactly one row; change it once and every order sees the new one.',
        'Splitting data so each fact is stored once is called **normalisation**.',
      ],
      code: { file: 'schema.sql', lang: 'sql', code: `CREATE TABLE customers (\n  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  name  text NOT NULL,\n  email text NOT NULL UNIQUE\n);\n\nCREATE TABLE orders (\n  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  customer_id integer NOT NULL REFERENCES customers (id),\n  item        text NOT NULL\n);`, hl: [9] },
      scene: { nodes: { c: customers(), o: orders() }, links: [link('o', 'c', { tone: 'data', label: 'customer_id → id' })], flows: [flow(['o', 'c'], { kind: 'data', label: 'points at', every: 3.8 })] },
    },
    {
      short: 'Foreign keys',
      beat: 'technique',
      title: 'A foreign key links — and protects — the relationship',
      body: [
        '`REFERENCES customers (id)` makes the database check every order: its `customer_id` must match a real customer. An order for customer 99 is rejected. Deleting a customer who still has orders is rejected too — unless you said otherwise.',
        '`ON DELETE CASCADE` deletes the orders along with the customer; `ON DELETE SET NULL` keeps them with no customer. The default (block it) is usually the safest.',
      ],
      code: { file: 'statement.sql', lang: 'sql', code: `INSERT INTO orders (customer_id, item) VALUES (99, 'Rye');\n-- ERROR: insert or update on table "orders" violates foreign key constraint\n\nDELETE FROM customers WHERE id = 1;\n-- ERROR: … is still referenced from table "orders"`, err: [2, 5] },
      detail: [table(['ON DELETE', 'Deleting a customer…'], ['(default) / RESTRICT', 'is refused while orders exist'], ['CASCADE', 'deletes their orders too'], ['SET NULL', 'keeps the orders, customer_id becomes NULL']), keys('Foreign keys make broken links impossible.')],
      scene: {
        nodes: { c: customers(), o: orders(), bad: chip(730, 300, 'order for customer 99 → rejected', { tone: 'danger', icon: 'ban', state: 'error' }) },
        links: [link('o', 'c', { tone: 'data', label: 'customer_id → id' }), link('bad', 'c', { tone: 'danger', state: 'error' })],
      },
    },
    {
      short: 'Many-to-many',
      beat: 'technique',
      title: 'One-to-many, and many-to-many',
      body: [
        'One customer has **many** orders: the foreign key goes on the “many” side (`orders.customer_id`). But an order holds many products, and a product appears in many orders — **many-to-many**. Neither side can hold one id, so you add a third table in between, a **join table**, with a row per pairing.',
        '`order_items (order_id, product_id, qty)` says “order 10 has 2 rye”. Its two foreign keys together are its primary key.',
      ],
      code: { file: 'schema.sql', lang: 'sql', code: `CREATE TABLE order_items (\n  order_id   integer REFERENCES orders (id),\n  product_id integer REFERENCES products (id),\n  qty        integer NOT NULL CHECK (qty > 0),\n  PRIMARY KEY (order_id, product_id)\n);`, hl: [2, 3, 5] },
      scene: {
        nodes: {
          o: chip(180, 300, 'orders', { tone: 'data', icon: 'db' }),
          oi: code(500, 300, asTable(['order_id', 'product_id', 'qty'], [[10, 2, 2], [10, 1, 1], [12, 3, 4]]), { file: 'order_items', lang: 'text', w: 330 }),
          p: chip(830, 300, 'products', { tone: 'data', icon: 'db' }),
        },
        links: [link('oi', 'o', { tone: 'data', label: 'order_id' }), link('oi', 'p', { tone: 'data', label: 'product_id' })],
      },
    },
    {
      short: 'JOIN',
      beat: 'technique',
      title: 'JOIN puts the tables back together',
      body: [
        'Split tables are joined again when you read them. `FROM orders o JOIN customers c ON o.customer_id = c.id` pairs each order with its customer — the condition after `ON` says which rows belong together. Short aliases (`o`, `c`) keep it readable.',
        'A plain `JOIN` (an **inner** join) keeps only pairs that match on both sides.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT c.name, o.id, o.item\nFROM customers c\nJOIN orders o ON o.customer_id = c.id;`, hl: [3] },
      scene: joined(sqlOf('inner', false), ['name', 'id', 'item'], join('inner', false)),
    },
    {
      short: 'LEFT JOIN',
      beat: 'technique',
      title: 'LEFT JOIN keeps everything on the left',
      body: [
        'Sam has no orders, so an inner join drops him. Often that’s wrong: “list all customers and their orders” should include Sam. `LEFT JOIN` keeps **every** row from the left table; where there’s no match, the right table’s columns are `NULL`.',
        'Add `WHERE o.id IS NULL` and you get just the customers with no orders — a question you’ll ask often.',
      ],
      check: {
        q: 'Ravi has 2 orders, Mira 1, Sam 0. How many rows does `customers LEFT JOIN orders` return?',
        options: ['3', '4', '2', '6'],
        answer: 1,
        explain: 'Ravi appears twice (one row per order), Mira once, and Sam once with NULLs because LEFT JOIN keeps every customer. 2 + 1 + 1 = 4. An inner join would give 3.',
      },
      code: { file: 'query.sql', lang: 'sql', code: `SELECT c.name, o.id, o.item\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id;`, hl: [3] },
      scene: joined(sqlOf('left', false), ['name', 'id', 'item'], join('left', false)),
    },
    {
      short: 'Three tables',
      beat: 'technique',
      title: 'Joining through a join table',
      body: [
        'To list what each order contains, go through the join table: orders → order_items → products, one `JOIN` per step. Then group and sum as usual — total spend per customer is a join plus a `GROUP BY`.',
        'Joins are what relational databases are built for; with the right indexes (foreign key columns are the usual ones), they stay fast on millions of rows.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT o.id, p.name, oi.qty, p.price * oi.qty AS line_total\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.id\nJOIN products p     ON p.id = oi.product_id\nWHERE o.id = 10;`, hl: [3, 4] },
      detail: [callout('tip', 'Postgres doesn’t index foreign key columns automatically. Add `CREATE INDEX ON orders (customer_id);` for columns you join or filter on often.'), keys('One JOIN per hop; join tables bridge many-to-many.')],
      scene: {
        nodes: {
          o: chip(160, 300, 'orders', { tone: 'data', icon: 'db' }),
          oi: chip(400, 300, 'order_items', { tone: 'data', icon: 'db' }),
          p: chip(630, 300, 'products', { tone: 'data', icon: 'db' }),
          r: code(850, 300, asTable(['item', 'qty'], [['Rye', 2], ['Sourdough', 1]]), { file: 'order 10', lang: 'text', w: 230 }),
        },
        links: [link('o', 'oi', { tone: 'data' }), link('oi', 'p', { tone: 'data' }), link('p', 'r', { tone: 'data' })],
        flows: [flow(['o', 'oi', 'p', 'r'], { kind: 'data', label: ['order_id', 'product_id', 'rows'], every: 4.6 })],
      },
    },
    {
      short: 'Denormalise?',
      beat: 'tradeoff',
      title: 'Normalise first; copy data only on purpose',
      body: [
        'Normalised data is correct by construction: each fact once. Occasionally you **copy** data deliberately — an order stores the price paid, because the product’s price will change later and the order must remember what was charged. That’s a snapshot, not a duplicate.',
        'MongoDB asks the same question in different words: **embed** related data in one document, or **reference** it by id. The MongoDB lessons come next — the reasoning is the same.',
      ],
      detail: [table(['Copy it?', 'Why'], ['order.price_paid', 'yes — the price at the time is a fact about the order'], ['order.customer_email', 'no — look it up through customer_id'], ['a cached order total', 'only if measured slow, and kept in sync']), keys('Store each fact once; copy only what is a snapshot in time.')],
      scene: { nodes: { c: customers(), o: orders(), snap: chip(730, 300, 'order.price_paid = snapshot ✓', { tone: 'ok' }) }, links: [link('o', 'c', { tone: 'data', label: 'customer_id → id' }), link('o', 'snap', { style: 'dashed', arrow: false })] },
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'Inner, left, and the missing',
      body: [
        'Switch between `JOIN` and `LEFT JOIN`, then add the `IS NULL` filter to each. Predict the row count every time.',
        'Then build `customers`, `orders` (with a foreign key) and a customer with no orders in sqlite3 or a Supabase/Neon editor, and run the same queries.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask it to write a JOIN, then ask “which rows would this drop?”. Inner joins silently losing rows is one of the most common bugs in generated SQL.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Relationships and joins',
      body: [
        'Store each fact once ({data:normalise}): split data into tables and link them with {data:foreign keys} (`REFERENCES`), which reject broken links. One-to-many: the key goes on the many side; many-to-many: a join table with two foreign keys.',
        '`JOIN … ON` puts tables back together: an inner join keeps only matches, `LEFT JOIN` keeps every left row (NULLs where nothing matches; `IS NULL` finds the missing). Copy data only when it’s a snapshot in time.',
      ],
      scene: joined(sqlOf('left', false), ['name', 'id', 'item'], join('left', false)),
    },
  ],
});
