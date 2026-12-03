import { box, code, definePage, exam, mini, nums, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Client–Server Model',
        ul(
          'The **client** (your browser, a phone app) __asks__; the **server** (a program on a computer somewhere) __answers__.',
          'They talk in **requests** and **responses** over HTTP.',
          'The server often asks a **database** in turn — so one click can involve three machines.',
          'Clients are many and untrusted; the server is the one place you control.',
        ),
        sketch({
          w: 440,
          h: 120,
          nodes: [
            { id: 'c', x: 60, y: 60, w: 100, h: 44, text: 'Client', icon: 'laptop', tone: 'blue' },
            { id: 's', x: 225, y: 60, w: 100, h: 44, text: 'Server', icon: 'server', tone: 'orange' },
            { id: 'd', x: 385, y: 60, w: 96, h: 56, shape: 'db', text: 'Database', tone: 'green' },
          ],
          edges: [
            { from: 'c', to: 's', label: 'request', ly: -14 },
            { from: 's', to: 'c', label: 'response', ly: 16, curve: 18 },
            { from: 's', to: 'd', arrow: 'both' },
          ],
        }),
      ),
      sec(
        'Anatomy of a URL',
        code(`https://shop.example.com:443/products/42?colour=red#reviews`, 'One URL'),
        table(
          ['Part', 'Example', 'Means'],
          [
            ['scheme', '`https`', 'how to talk (HTTP over TLS)'],
            ['host', '`shop.example.com`', 'which server (DNS turns it into an IP)'],
            ['port', '`:443`', 'which program (default for https, so usually hidden)'],
            ['path', '`/products/42`', 'which resource'],
            ['query', '`?colour=red`', 'extra parameters'],
            ['fragment', '`#reviews`', 'a spot on the page — __never sent__ to the server'],
          ],
        ),
      ),
    ),
    row(
      sec(
        'DNS → TCP → TLS → HTTP',
        mini(
          'Four steps before you see a page',
          ['Step', 'Question it answers', 'Costs'],
          [
            ['1. DNS', 'what is the server’s IP address?', '0–1 round trips (often cached)'],
            ['2. TCP', 'can we open a reliable connection?', '1 round trip'],
            ['3. TLS', 'can we encrypt, and is this really the server?', '1 round trip (TLS 1.3)'],
            ['4. HTTP', 'please send me `/products/42`', '1 round trip + server time'],
          ],
          'blue',
        ),
        box('On a far-away server with 100 ms round trips, that is ~300–400 ms before the first byte of HTML.'),
      ),
      sec(
        'Static vs Dynamic Responses',
        pairs(
          ['Static', 'the server sends a file as it is (HTML, CSS, images) — fast, easy to cache'],
          ['Dynamic', 'code runs for each request (reads the database, checks who you are) and builds the answer'],
        ),
        p('Most products mix both: static files from a CDN, dynamic data from an API.'),
      ),
    ),
    row(
      sec(
        'What Happens When You Type a URL',
        nums(
          'The browser **parses** the URL; checks its cache.',
          '**DNS** lookup: name → IP address.',
          '**TCP** handshake with the server (port 443).',
          '**TLS** handshake: keys agreed, certificate checked.',
          'Browser sends the **HTTP request** (`GET /`, headers, cookies).',
          'Server runs code / reads files, sends the **response** (status, headers, HTML).',
          'Browser **parses HTML**, finds CSS, JS, images → more requests.',
          'Builds DOM + CSSOM → layout → **paint**. You see the page.',
        ),
      ),
      exam(
        'Client asks, server answers, database remembers.',
        'URL = scheme :// host : port / path ? query # fragment (the fragment stays in the browser).',
        'Before any HTML: DNS → TCP → TLS → HTTP — round trips add up.',
        'Static = files as-is; dynamic = code runs per request.',
        'A page = the HTML + many more requests for CSS, JS and images.',
      ),
      [1.15, 1],
    ),
  ],
  quote: 'Every page you’ve ever seen was an answer to a question your browser asked.',
});
