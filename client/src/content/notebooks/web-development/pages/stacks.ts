import { box, cards, definePage, exam, nums, p, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'What a Stack Is',
        ul(
          'A **stack** = the set of technologies one product is built with: frontend, backend, database, hosting.',
          'Every stack solves the __same problems__: show a screen, answer requests, remember data, know the user.',
          'Pick one, learn it deeply, and you can recognise the same parts in any other.',
        ),
        table(
          ['Stack', 'Frontend', 'Backend', 'Database'],
          [
            ['**MERN**', 'React', 'Node + Express', 'MongoDB'],
            ['**MEAN**', 'Angular', 'Node + Express', 'MongoDB'],
            ['**LAMP**', 'HTML/JS', 'PHP on Apache, Linux', 'MySQL'],
            ['**Next.js full-stack**', 'React', 'Next.js server code', 'Postgres (often)'],
            ['**Django / FastAPI**', 'any', 'Python', 'Postgres'],
          ],
        ),
      ),
      sec(
        'MERN, in One Click',
        nums('**React** in the browser draws the page and sends a request', '**Node + Express** on the server runs the route', '**MongoDB** stores and returns the data as JSON documents', 'The JSON goes back; React redraws'),
        box('One language (JavaScript / TypeScript) and one data shape (JSON) from screen to database — the reason this course uses it.'),
      ),
    ),
    row(
      sec(
        'Static vs Dynamic Sites',
        cards(
          { label: 'Static', sub: 'files, built ahead of time', tone: 'green', points: ['HTML/CSS/JS served as-is from a CDN', 'Fast, cheap, very hard to break', 'Blogs, docs, portfolios, landing pages'] },
          { label: 'Dynamic', sub: 'code runs per request', tone: 'orange', points: ['Server builds the answer from a database', 'Logins, carts, dashboards', 'Needs a server (or serverless functions)'] },
        ),
        p('**JAMstack** = static pages (Markup) + JavaScript in the browser + APIs for anything dynamic. Rendering words you’ll meet: **CSR** (browser renders), **SSR** (server renders each request), **SSG** (rendered at build time).'),
      ),
      sec(
        'Monolith vs Microservices',
        table(
          ['', 'Monolith', 'Microservices'],
          [
            ['Shape', 'one app, one deploy', 'many small services, each deployed alone'],
            ['Good at', 'simple to build, test and run', 'big teams working independently, scaling parts separately'],
            ['Costs', 'can get tangled as it grows', 'network calls, monitoring, many moving parts'],
            ['Start with', '__yes__ — almost always', 'only when a real problem demands it'],
          ],
        ),
      ),
    ),
    row(
      sec(
        'How to Choose a Stack',
        ul(
          '**The problem first**: real-time? heavy data? SEO? offline? Each nudges the choice.',
          '**What you (and your team) know** — the fastest stack is the one you can already debug.',
          '**Community and docs**: popular tools have answers, libraries, and AI that knows them well.',
          '**Hosting and cost**: where will it run, and what does it cost at 10 users and at 10,000?',
          '__Boring is good__: proven tools fail in known ways.',
        ),
      ),
      exam(
        'Stack = frontend + backend + database + hosting.',
        'MERN = MongoDB, Express, React, Node (MEAN swaps in Angular; LAMP = Linux, Apache, MySQL, PHP).',
        'Static = files from a CDN; dynamic = code per request. CSR / SSR / SSG.',
        'Start with a monolith; split only when you must.',
        'Choose by the problem, your skills, the community, and the cost.',
      ),
      [1, 1.15],
    ),
  ],
  quote: 'The stack is how you answer the problem — never the problem itself.',
});
