import { box, callout, chip, code, db, defineLesson, flow, keys, link, practice, table } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

const asTable = (head: string[], rows: (string | number | null)[][]) => {
  const cells = [head, ...rows.map((r) => r.map((c) => (c === null ? 'NULL' : String(c))))];
  const w = head.map((_, i) => Math.max(...cells.map((r) => r[i].length)));
  const line = (r: string[]) => r.map((c, i) => c.padEnd(w[i])).join(' | ');
  return [line(head), w.map((n) => '-'.repeat(n)).join('-+-'), ...cells.slice(1).map(line)].join('\n');
};

/* ---------- layout: the statement on the left, the table after it ran on the right ---------- */
const HEAD = ['id', 'name', 'price'];
type Row = [number, string, number];
const BASE: Row[] = [
  [1, 'Sourdough', 180],
  [2, 'Rye', 160],
  [3, 'Croissant', 90],
];
const stmt = (sql: string, hl: number[] = [], err: number[] = []): NodeSpec => code(270, 300, sql, { file: 'statement.sql', lang: 'sql', w: 440, hl, err });
const after = (rows: (string | number | null)[][], o: Partial<NodeSpec> & { title?: string } = {}): NodeSpec =>
  ({ ...code(760, 300, asTable(HEAD, rows), { file: o.title ?? 'products, afterwards', lang: 'text', w: 330 }), ...o }) as NodeSpec;
const run = (sql: string, rows: (string | number | null)[][], o: { hl?: number[]; err?: number[]; state?: NodeSpec['state']; label?: string } = {}): Scene => ({
  nodes: { s: stmt(sql, o.hl, o.err), t: after(rows, { state: o.state }) },
  links: [link('s', 't', { tone: o.state === 'error' ? 'danger' : 'data', label: o.label ?? 'run' })],
  flows: [flow(['s', 't'], { kind: o.state === 'error' ? 'err' : 'data', label: 'write', every: 4 })],
});

export default defineLesson({
  goals: [
    { text: 'Add rows with INSERT', step: 1 },
    { text: 'Change rows with UPDATE', step: 2 },
    { text: 'Never forget the WHERE', step: 3 },
    { text: 'Stop SQL injection with parameters', step: 7 },
    { text: 'All-or-nothing changes: transactions', step: 8 },
  ],
  steps: [
    {
      short: 'INSERT',
      beat: 'technique',
      title: 'INSERT adds rows',
      body: [
        '`INSERT INTO products (name, price) VALUES (\'Seeded loaf\', 200);` adds a row. List the columns you’re giving; the rest get their `DEFAULT` (the id, a `created_at`). Several rows can go in one statement.',
        'In Postgres, `RETURNING id` (or `RETURNING *`) gives you back the new row — exactly what an API needs to answer `201 Created`.',
      ],
      code: { file: 'statement.sql', lang: 'sql', code: `INSERT INTO products (name, price)\nVALUES ('Seeded loaf', 200)\nRETURNING id;\n\nINSERT INTO products (name, price)\nVALUES ('Baguette', 120), ('Bun', 110);`, hl: [1, 2, 3] },
      scene: run("INSERT INTO products (name, price)\nVALUES ('Seeded loaf', 200)\nRETURNING id;", [...BASE, [4, 'Seeded loaf', 200]], { hl: [2] }),
    },
    {
      short: 'UPDATE',
      beat: 'technique',
      title: 'UPDATE changes rows — the ones WHERE picks',
      body: [
        '`UPDATE products SET price = 170 WHERE id = 2;` changes the rows the `WHERE` matches. `SET` can change several columns, and use the old value: `SET price = price * 1.1`.',
        'The database reports how many rows it changed (`UPDATE 1`) — a quick check that you hit what you meant.',
      ],
      code: { file: 'statement.sql', lang: 'sql', code: `UPDATE products\nSET price = 170\nWHERE id = 2;\n-- UPDATE 1`, hl: [2, 3] },
      scene: run('UPDATE products\nSET price = 170\nWHERE id = 2;', [[1, 'Sourdough', 180], [2, 'Rye', 170], [3, 'Croissant', 90]], { hl: [3], label: 'UPDATE 1' }),
    },
    {
      short: 'No WHERE',
      beat: 'problem',
      title: 'An UPDATE without WHERE changes every row',
      body: [
        'Late at night you mean to give the rye a new price, and you run `UPDATE products SET price = 0;` — the `WHERE` forgotten. There’s no “are you sure?”: **every** product now costs nothing, and the database answers `UPDATE 3`.',
        'The same goes for `DELETE FROM products;` — it empties the table.',
      ],
      check: {
        q: 'What does `UPDATE products SET price = 0;` do?',
        options: ['Nothing — UPDATE needs a WHERE', 'Sets the price of every row to 0', 'Sets the first row only', 'Asks for confirmation'],
        answer: 1,
        explain: 'WHERE is optional. Without it, UPDATE (and DELETE) apply to every row in the table. The row count in the reply (`UPDATE 3`) is your only warning.',
      },
      scene: run('UPDATE products\nSET price = 0;\n-- UPDATE 3  (every row!)', BASE.map(([id, name]) => [id, name, 0]), { err: [2], state: 'error', label: 'UPDATE 3' }),
    },
    {
      short: 'Safe habits',
      beat: 'solution',
      title: 'Habits that make writes safe',
      body: [
        'Before an `UPDATE` or `DELETE`, run a `SELECT` with **the same WHERE** and check the rows it returns. Do risky changes inside a **transaction** (`BEGIN;` … check … `COMMIT;` or `ROLLBACK;`), so you can take them back. Keep automatic backups on — managed databases do this for you.',
        'In app code, these statements almost always target one row by its primary key: `WHERE id = $1`.',
      ],
      code: { file: 'statement.sql', lang: 'sql', code: `SELECT * FROM products WHERE id = 2;   -- 1. look first\n\nBEGIN;                                 -- 2. take it back if wrong\nUPDATE products SET price = 170 WHERE id = 2;\n-- UPDATE 1 ✓\nCOMMIT;                                -- (or ROLLBACK;)`, hl: [1, 3, 6] },
      detail: [keys('SELECT with the same WHERE first.', 'BEGIN … COMMIT / ROLLBACK for anything risky.')],
      scene: run('BEGIN;\nUPDATE products SET price = 170\n  WHERE id = 2;\nCOMMIT;', [[1, 'Sourdough', 180], [2, 'Rye', 170], [3, 'Croissant', 90]], { hl: [1, 4], state: 'ok', label: 'UPDATE 1' }),
    },
    {
      short: 'DELETE',
      beat: 'technique',
      title: 'DELETE removes rows — or doesn’t',
      body: [
        '`DELETE FROM products WHERE id = 3;` removes the row for good. If other rows point at it (an order for that product), a foreign key may **block** the delete — on purpose, so you don’t leave orders pointing at nothing (more in the next lesson).',
        'Many apps never truly delete: they set a `deleted_at` timestamp and filter it out (“soft delete”), so mistakes can be undone and history stays intact.',
      ],
      code: { file: 'statement.sql', lang: 'sql', code: `DELETE FROM products WHERE id = 3;\n\n-- soft delete instead\nUPDATE products SET deleted_at = now() WHERE id = 3;\nSELECT * FROM products WHERE deleted_at IS NULL;`, hl: [1, 4] },
      scene: run('DELETE FROM products\nWHERE id = 3;', [[1, 'Sourdough', 180], [2, 'Rye', 160]], { hl: [2], label: 'DELETE 1' }),
    },
    {
      short: 'Injection',
      beat: 'problem',
      title: 'Gluing user input into SQL',
      body: [
        'A login route builds its query by joining strings: `"SELECT * FROM users WHERE email = \'" + email + "\'"`. Someone types this as their email: `\' OR \'1\'=\'1`. The query becomes `WHERE email = \'\' OR \'1\'=\'1\'` — true for **every** row.',
        'This is [[sql-injection|SQL injection]], one of the oldest and still most damaging attacks: the user’s text is run as part of your SQL. It can read, change or delete anything the app can.',
      ],
      code: { file: 'login.js', lang: 'js', code: `// ❌ never do this\nconst sql = "SELECT * FROM users WHERE email = '" + email + "'";\n\n// email = ' OR '1'='1\n// → SELECT * FROM users WHERE email = '' OR '1'='1'`, err: [2, 5] },
      scene: {
        nodes: {
          s: stmt("SELECT * FROM users\nWHERE email = ''\n   OR '1'='1';", [], [3]),
          t: db(760, 300, 'users', { items: ['every row returned'], tone: 'danger', w: 220, state: 'error' }),
        },
        links: [link('s', 't', { tone: 'danger', state: 'error' })],
        flows: [flow(['s', 't'], { kind: 'err', label: "' OR '1'='1", every: 3.8 })],
      },
    },
    {
      short: 'Parameters',
      beat: 'solution',
      title: 'Parameters: data stays data',
      body: [
        'Never put values into the SQL text. Write placeholders — `$1`, `$2` in Postgres (`?` in MySQL and SQLite) — and pass the values **separately**. The driver sends them apart from the query, so the database treats them strictly as data: `\' OR \'1\'=\'1` is just a weird email that matches nobody.',
        'ORMs and query builders (Prisma, Drizzle, Knex) do this for you — as long as you don’t bypass them by building raw SQL strings yourself.',
      ],
      code: { file: 'login.js', lang: 'js', code: `import pg from 'pg';\nconst pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });\n\nconst { rows } = await pool.query(\n  'SELECT id, name FROM users WHERE email = $1',\n  [email],          // sent separately — never part of the SQL\n);`, hl: [5, 6] },
      detail: [table(['Database', 'Placeholder'], ['PostgreSQL (pg)', '`$1`, `$2`, …'], ['MySQL, SQLite', '`?`'], ['Prisma / Drizzle', 'built in (their query APIs)']), callout('warn', 'Template strings are not parameters: `` `… WHERE email = \'${email}\'` `` is the same injection hole with nicer syntax.'), keys('Placeholders + values, always.', 'Data must never become code.')],
      scene: {
        nodes: {
          s: stmt("SELECT id, name FROM users\nWHERE email = $1;\n\n-- values: [\"' OR '1'='1\"]", [2, 4]),
          t: db(760, 300, 'users', { items: ['0 rows — no such email'], tone: 'ok', w: 220, state: 'ok' }),
        },
        links: [link('s', 't', { tone: 'ok' })],
        flows: [flow(['s', 't'], { kind: 'req', label: 'query + [values]', back: 'res', backLabel: '0 rows', every: 4 })],
      },
    },
    {
      short: 'Transactions',
      beat: 'technique',
      title: 'Transactions: all or nothing',
      body: [
        'Placing an order is several writes: insert the order, reduce the stock, record the payment. If the server crashes after the first, you’re left with an order and no stock change. A [[transaction|transaction]] groups them: `BEGIN`, the statements, `COMMIT` — and either **all** happen or, on any error or `ROLLBACK`, **none** do.',
        'Other users never see a half-finished transaction.',
      ],
      code: { file: 'statement.sql', lang: 'sql', code: `BEGIN;\nINSERT INTO orders (customer_id, product_id, qty) VALUES (1, 2, 2);\nUPDATE products SET stock = stock - 2 WHERE id = 2 AND stock >= 2;\n-- if the UPDATE changed 0 rows: ROLLBACK;\nCOMMIT;`, hl: [1, 5] },
      scene: {
        nodes: {
          a: chip(220, 190, 'INSERT order', { tone: 'data', state: 'ok' }),
          b: chip(220, 300, 'UPDATE stock', { tone: 'data', state: 'ok' }),
          c: chip(220, 410, 'INSERT payment', { tone: 'data', state: 'ok' }),
          tx: box(560, 300, 'COMMIT', { sub: 'all three, or none', icon: 'lock', tone: 'ok', w: 220, state: 'ok' }),
          t: db(860, 300, 'database', { items: ['orders', 'products', 'payments'], tone: 'data', w: 180 }),
        },
        links: [link('a', 'tx', { arrow: false }), link('b', 'tx', { arrow: false }), link('c', 'tx', { arrow: false }), link('tx', 't', { tone: 'ok' })],
        flows: [flow(['tx', 't'], { kind: 'data', label: 'together', every: 3.6 })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: build a safe query',
      body: [
        'Write `findUserByEmail(email)` that returns what you’d pass to `pool.query`: `{ text, values }`. The text must use a `$1` placeholder and must **not** contain the email; the values array holds the email exactly as given — even when it’s an attack.',
      ],
      practice: practice(
        'Return { text, values } for a parameterised query that finds a user by email.',
        `function findUserByEmail(email) {\n  // return { text: 'SELECT … $1', values: [ … ] }\n}\n\nconsole.log(findUserByEmail("' OR '1'='1"));`,
        `function findUserByEmail(email) {\n  return {\n    text: 'SELECT id, name FROM users WHERE email = $1',\n    values: [email],\n  };\n}`,
        [
          { label: 'the text uses $1', run: "findUserByEmail('a@b.com').text.includes('$1')" },
          { label: 'the email is not in the text', run: "!findUserByEmail('a@b.com').text.includes('a@b.com')" },
          { label: 'the value is passed separately', run: "(() => { const q = findUserByEmail(\"' OR '1'='1\"); return Array.isArray(q.values) && q.values[0] === \"' OR '1'='1\" && !q.text.includes(\"'1'='1\"); })()" },
          { label: 'it queries the users table by email', run: "/from\\s+users\\s+where\\s+email\\s*=\\s*\\$1/i.test(findUserByEmail('x').text)" },
        ],
        ['The SQL text is a fixed string: "SELECT id, name FROM users WHERE email = $1".', 'Put the email in the values array: [email].', 'Never concatenate or interpolate the email into text.'],
      ),
      scene: {
        nodes: {
          s: stmt("SELECT id, name FROM users\nWHERE email = $1;", [2]),
          t: db(760, 300, 'users', { items: ['values: [email]'], tone: 'ok', w: 220 }),
        },
        links: [link('s', 't', { tone: 'ok' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Insert, update and delete',
      body: [
        '`INSERT … VALUES … RETURNING` adds rows; `UPDATE … SET … WHERE` changes them; `DELETE … WHERE` removes them (or soft-delete with `deleted_at`). A {danger:missing WHERE hits every row} — SELECT with the same WHERE first, and use BEGIN … COMMIT/ROLLBACK.',
        'Never glue user input into SQL: use {ok:parameters} (`$1` + values) or an ORM, and SQL injection can’t happen. Group related writes in a {data:transaction}: all or nothing.',
      ],
      scene: run('INSERT INTO products (name, price)\nVALUES ($1, $2)\nRETURNING id;', [...BASE, [4, 'Seeded loaf', 200]]),
    },
  ],
});
