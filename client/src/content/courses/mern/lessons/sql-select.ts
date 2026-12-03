import { callout, choice, code, defineLesson, defineSandbox, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

/* ---------- the data: one small products table ---------- */
type P = { id: number; name: string; price: number; category: string };
const PRODUCTS: P[] = [
  { id: 1, name: 'Sourdough', price: 180, category: 'bread' },
  { id: 2, name: 'Rye', price: 160, category: 'bread' },
  { id: 3, name: 'Croissant', price: 90, category: 'pastry' },
  { id: 4, name: 'Seeded loaf', price: 200, category: 'bread' },
  { id: 5, name: 'Cinnamon bun', price: 110, category: 'pastry' },
  { id: 6, name: 'Baguette', price: 120, category: 'bread' },
];
const asTable = (head: string[], rows: (string | number | null)[][]) => {
  const cells = [head, ...rows.map((r) => r.map((c) => (c === null ? 'NULL' : String(c))))];
  const w = head.map((_, i) => Math.max(...cells.map((r) => r[i].length)));
  const line = (r: string[]) => r.map((c, i) => c.padEnd(w[i])).join(' | ');
  const out = [line(head), w.map((n) => '-'.repeat(n)).join('-+-'), ...cells.slice(1).map(line)];
  if (rows.length === 0) out.push('(0 rows)');
  return out.join('\n');
};

/* ---------- layout: the query on the left, the result on the right ---------- */
const query = (sql: string, hl: number[] = []): NodeSpec => code(270, 300, sql, { file: 'query.sql', lang: 'sql', w: 420, hl });
const result = (head: string[], rows: (string | number | null)[][], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...code(750, 300, asTable(head, rows), { file: `result · ${rows.length} row${rows.length === 1 ? '' : 's'}`, lang: 'text', w: 380 }), ...o }) as NodeSpec;
const ask = (sql: string, head: string[], rows: (string | number | null)[][], hl: number[] = [], o: Partial<NodeSpec> = {}): Scene => ({
  nodes: { q: query(sql, hl), r: result(head, rows, o) },
  links: [link('q', 'r', { tone: 'data', label: 'run' })],
  flows: [flow(['q', 'r'], { kind: 'data', label: 'rows', every: 4 })],
});
const all = PRODUCTS.map((p) => [p.id, p.name, p.price, p.category]);
const HEAD = ['id', 'name', 'price', 'category'];

/* ---------- the sandbox: WHERE, ORDER BY, LIMIT — run on the table above ---------- */
const WHERE: Record<string, [string, (p: P) => boolean]> = {
  none: ['', () => true],
  bread: ["WHERE category = 'bread'", (p) => p.category === 'bread'],
  cheap: ['WHERE price < 150', (p) => p.price < 150],
  both: ["WHERE category = 'bread' AND price < 190", (p) => p.category === 'bread' && p.price < 190],
};
const ORDER: Record<string, [string, (a: P, b: P) => number]> = {
  none: ['', (a, b) => a.id - b.id],
  asc: ['ORDER BY price', (a, b) => a.price - b.price],
  desc: ['ORDER BY price DESC', (a, b) => b.price - a.price],
};
const sandbox = defineSandbox({
  intro: 'Build a query from the parts. The result is exactly what SQL returns for this table.',
  controls: [
    choice('where', 'WHERE', [
      ['none', 'none'],
      ['bread', "category = 'bread'"],
      ['cheap', 'price < 150'],
      ['both', 'both conditions'],
    ]),
    choice('order', 'ORDER BY', [
      ['none', 'none'],
      ['asc', 'price'],
      ['desc', 'price DESC'],
    ]),
    choice('limit', 'LIMIT', [
      ['all', 'none'],
      ['2', '2'],
    ]),
  ],
  compute: (v) => {
    const [whereSql, keep] = WHERE[String(v.where)];
    const [orderSql, sort] = ORDER[String(v.order)];
    const limit = v.limit === '2' ? 2 : Infinity;
    const rows = PRODUCTS.filter(keep).sort(sort).slice(0, limit);
    const sql = ['SELECT id, name, price, category', 'FROM products', whereSql, orderSql, limit === 2 ? 'LIMIT 2' : ''].filter(Boolean).join('\n') + ';';
    return {
      scene: ask(sql, HEAD, rows.map((p) => [p.id, p.name, p.price, p.category])),
      metrics: { rows: rows.length, scanned: PRODUCTS.length },
      note:
        rows.length === 0
          ? 'No row matches — an empty result is a normal answer, not an error.'
          : `**${rows.length} row${rows.length === 1 ? '' : 's'}**. ${whereSql ? 'WHERE keeps only matching rows; ' : ''}${orderSql ? 'ORDER BY sorts them; ' : 'without ORDER BY the order isn’t guaranteed; '}${limit === 2 ? 'LIMIT keeps the first two.' : 'no LIMIT returns them all.'}`,
      tone: 'ok',
    };
  },
});

export default defineLesson({
  metrics: [
    { id: 'rows', label: 'Rows returned' },
    { id: 'scanned', label: 'Rows in the table' },
  ],
  goals: [
    { text: 'SELECT columns FROM a table', step: 1 },
    { text: 'Filter with WHERE', step: 2 },
    { text: 'Sort and limit', step: 3 },
    { text: 'NULL and IS NULL', step: 4 },
    { text: 'Count and group: aggregates and GROUP BY', step: 6 },
  ],
  steps: [
    {
      short: 'SELECT',
      beat: 'setup',
      title: 'Ask a question, get a table back',
      body: [
        '`SELECT` reads data. Name the **columns** you want and the **table** they come from, and the database answers with a new, temporary table: the result. `SELECT *` means every column — handy for exploring, but in app code name the columns you need.',
        'SQL keywords are written in capitals by habit (the database doesn’t care); strings go in **single** quotes; each statement ends with `;`.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT name, price\nFROM products;`, hl: [1, 2] },
      scene: ask('SELECT name, price\nFROM products;', ['name', 'price'], PRODUCTS.map((p) => [p.name, p.price])),
    },
    {
      short: 'WHERE',
      beat: 'technique',
      title: 'WHERE: only the rows you want',
      body: [
        '`WHERE` keeps the rows for which a condition is true. Compare with `=`, `<>` (not equal), `<`, `>`, `<=`, `>=`; combine with `AND`, `OR`, `NOT`; and use `IN (…)` for a list, `BETWEEN a AND b` for a range, `LIKE \'S%\'` for text patterns (`%` = anything).',
        'The database does the filtering — your server only receives the matching rows.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT id, name, price, category\nFROM products\nWHERE category = 'bread' AND price < 190;`, hl: [3] },
      detail: [table(['Condition', 'Keeps'], ['`price < 150`', 'cheaper than 150'], ['`category IN (\'bread\', \'cake\')`', 'either category'], ['`price BETWEEN 100 AND 180`', 'inclusive range'], ['`name LIKE \'S%\'`', 'names starting with S'], ['`NOT in_stock`', 'out-of-stock rows']), keys('WHERE filters rows in the database, before anything is sent.')],
      scene: ask("SELECT id, name, price, category\nFROM products\nWHERE category = 'bread'\n  AND price < 190;", HEAD, PRODUCTS.filter((p) => p.category === 'bread' && p.price < 190).map((p) => [p.id, p.name, p.price, p.category]), [3, 4]),
    },
    {
      short: 'ORDER, LIMIT',
      beat: 'technique',
      title: 'ORDER BY and LIMIT',
      body: [
        '`ORDER BY price` sorts the result (`DESC` for largest first; several columns break ties). **Without** `ORDER BY`, a database may return rows in any order — never rely on it. `LIMIT 10` keeps only the first ten rows, `OFFSET 20` skips twenty: the basis of paging.',
        'Order matters: SQL filters (WHERE), then sorts (ORDER BY), then cuts (LIMIT).',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT name, price\nFROM products\nORDER BY price DESC\nLIMIT 3;`, hl: [3, 4] },
      scene: ask('SELECT name, price\nFROM products\nORDER BY price DESC\nLIMIT 3;', ['name', 'price'], [...PRODUCTS].sort((a, b) => b.price - a.price).slice(0, 3).map((p) => [p.name, p.price]), [3, 4]),
    },
    {
      short: '= NULL',
      beat: 'problem',
      title: 'WHERE phone = NULL finds nothing',
      body: [
        'You want customers who haven’t given a phone number, so you write `WHERE phone = NULL`. The query runs, no error — and returns **zero rows**, even though several customers have no phone.',
        '`NULL` means “unknown”. Is an unknown value equal to another unknown? Also unknown — so the condition is never true.',
      ],
      check: {
        q: 'Three customers have no phone (NULL). How many rows does `SELECT * FROM customers WHERE phone = NULL;` return?',
        options: ['3', '0 — comparing with NULL is never true; use IS NULL', 'All customers', 'It throws an error'],
        answer: 1,
        explain: '`= NULL` compares with “unknown”, which gives unknown, and WHERE only keeps rows where the condition is true. Write `WHERE phone IS NULL` (or `IS NOT NULL`).',
      },
      code: { file: 'query.sql', lang: 'sql', code: `SELECT * FROM customers WHERE phone = NULL;    -- ❌ 0 rows\nSELECT * FROM customers WHERE phone IS NULL;   -- ✅ 3 rows`, err: [1], hl: [2] },
      scene: ask('SELECT name, phone\nFROM customers\nWHERE phone = NULL;', ['name', 'phone'], [], [3], { state: 'error' }),
    },
    {
      short: 'Aggregates',
      beat: 'technique',
      title: 'Count, sum, average: aggregate functions',
      body: [
        'Aggregate functions turn many rows into one answer: `COUNT(*)` (how many rows), `SUM(price)`, `AVG(price)`, `MIN(price)`, `MAX(price)`. Combine with `WHERE` to aggregate only some rows.',
        'Let the database do this: it’s far faster than fetching every row into your server to add them up in JavaScript.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT COUNT(*) AS products,\n       AVG(price) AS avg_price,\n       MAX(price) AS top_price\nFROM products;`, hl: [1, 2, 3] },
      scene: ask('SELECT COUNT(*)  AS products,\n       AVG(price) AS avg_price,\n       MAX(price) AS top_price\nFROM products;', ['products', 'avg_price', 'top_price'], [[6, Math.round(PRODUCTS.reduce((s, p) => s + p.price, 0) / 6 * 100) / 100, 200]]),
    },
    {
      short: 'GROUP BY',
      beat: 'technique',
      title: 'GROUP BY: one answer per group',
      body: [
        '`GROUP BY category` splits the rows into groups and runs the aggregate once per group — products per category, sales per day, orders per customer. Every column you select must be either grouped or aggregated.',
        '`HAVING` filters the groups afterwards (`HAVING COUNT(*) > 2`), the way `WHERE` filters rows before.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `SELECT category, COUNT(*) AS items, MIN(price) AS cheapest\nFROM products\nGROUP BY category\nHAVING COUNT(*) > 1\nORDER BY items DESC;`, hl: [3, 4] },
      detail: [walk(['FROM', 'take the table'], ['WHERE', 'keep matching rows'], ['GROUP BY', 'split into groups'], ['HAVING', 'keep matching groups'], ['SELECT', 'compute the columns'], ['ORDER BY / LIMIT', 'sort and cut']), keys('GROUP BY + an aggregate = one row per group.', 'WHERE filters rows; HAVING filters groups.')],
      scene: ask('SELECT category,\n       COUNT(*)   AS items,\n       MIN(price) AS cheapest\nFROM products\nGROUP BY category;', ['category', 'items', 'cheapest'], [['bread', 4, 120], ['pastry', 2, 90]], [5]),
    },
    {
      short: 'What, not how',
      beat: 'insight',
      title: 'SQL says what you want, not how to get it',
      body: [
        'You never tell the database *how* to find the rows — which file to read, in what order. You describe the result; the database’s **query planner** works out the fastest way, using indexes when they exist. `EXPLAIN` shows the plan it chose.',
        'That’s why one SQL query can replace a page of loops — and why an index on a column you often filter by (like `email`) can turn a slow query into an instant one.',
      ],
      code: { file: 'query.sql', lang: 'sql', code: `EXPLAIN SELECT * FROM customers WHERE email = 'ravi@mail.com';\n-- Index Scan using customers_email_key on customers`, hl: [2] },
      detail: [callout('tip', 'AI assistants write SQL well, but check two things: that it filters in SQL rather than fetching everything and filtering in JavaScript, and that it never builds the query by gluing user input into the string (the next lesson shows why).')],
      scene: ask("EXPLAIN SELECT *\nFROM customers\nWHERE email = 'ravi@mail.com';", ['plan'], [['Index Scan using customers_email_key'], ['  Index Cond: (email = ...)']]),
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'Build a query',
      body: [
        'Combine a WHERE, an ORDER BY and a LIMIT, and predict the result before you look. Try `price < 150` with `ORDER BY price DESC` and `LIMIT 2` — which two pastries and breads come back?',
        'Then in sqlite3 or a Supabase/Neon editor, create a products table like this one and run the same queries for real.',
      ],
      callout: { kind: 'tip', text: 'Read a query in the order SQL runs it: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Reading data with SELECT',
      body: [
        '`SELECT columns FROM table` returns a result table. {data:WHERE} keeps matching rows (`=`, `<`, `AND`, `IN`, `BETWEEN`, `LIKE`); {data:ORDER BY} sorts — never rely on order without it; `LIMIT`/`OFFSET` cut and page. Test missing values with `IS NULL`, never `= NULL`.',
        'Aggregates (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) summarise; `GROUP BY` gives one row per group and `HAVING` filters groups. You say what you want; the planner decides how — faster with indexes.',
      ],
      scene: ask('SELECT id, name, price, category\nFROM products;', HEAD, all),
    },
  ],
});
