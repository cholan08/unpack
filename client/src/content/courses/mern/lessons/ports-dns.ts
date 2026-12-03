import { box, callout, chip, db, defineLesson, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: one server, several programs, each behind a port ---------- */
type Port = 'p443' | 'p22' | 'p5432' | 'p3000';
const server = (on: Partial<Record<Port | 'srv', NodeSpec['state']>> = {}) => ({
  client: box(150, 300, 'Your laptop', { sub: '198.51.100.7', icon: 'browser', tone: 'client', w: 190 }),
  srv: box(480, 300, '203.0.113.10', { sub: 'one IP address', icon: 'server', tone: 'server', w: 200, state: on.srv }),
  p443: chip(800, 120, ':443  web server (HTTPS)', { tone: 'client', state: on.p443 }),
  p22: chip(800, 240, ':22  SSH (remote login)', { tone: 'neutral', state: on.p22 }),
  p5432: chip(800, 360, ':5432  PostgreSQL', { tone: 'data', state: on.p5432 }),
  p3000: chip(800, 480, ':3000  your Node app', { tone: 'server', state: on.p3000 }),
});
const portLinks = [link('client', 'srv'), link('srv', 'p443', { arrow: false }), link('srv', 'p22', { arrow: false }), link('srv', 'p5432', { arrow: false }), link('srv', 'p3000', { arrow: false })];

/* ---------- DNS: the resolver asks root → .com → the domain's own nameserver ---------- */
type D = 'you' | 'res' | 'root' | 'tld' | 'auth';
const dns = (on: Partial<Record<D, NodeSpec['state']>> = {}) => ({
  you: box(140, 300, 'Your laptop', { sub: 'asha-bakery.com?', icon: 'browser', tone: 'client', w: 190, state: on.you }),
  res: box(440, 300, 'Resolver', { sub: 'your ISP, or 1.1.1.1', icon: 'search', tone: 'net', w: 250, state: on.res }),
  root: chip(800, 130, 'root server', { tone: 'net', icon: 'globe', state: on.root }),
  tld: chip(800, 300, '.com server', { tone: 'net', icon: 'globe', state: on.tld }),
  auth: chip(800, 470, 'asha-bakery.com’s nameserver', { tone: 'net', icon: 'db', state: on.auth }),
});
const dnsLinks = [link('you', 'res'), link('res', 'root', { style: 'dashed' }), link('res', 'tld', { style: 'dashed' }), link('res', 'auth', { style: 'dashed' })];

export default defineLesson({
  goals: [
    { text: 'Ports: one address, many programs', step: 1 },
    { text: 'Fix “address already in use”', step: 3 },
    { text: 'What TCP adds, and when UDP wins', step: 4 },
    { text: 'How DNS finds an address', step: 6 },
    { text: 'The DNS records you’ll set for a domain', step: 7 },
  ],
  steps: [
    {
      short: 'Ports',
      beat: 'setup',
      title: 'One address, many programs',
      body: [
        'An IP address gets a packet to the right **machine**. But a server runs many programs that use the network at once: a web server, a database, a remote-login service. The [[port|port]] number — 0 to 65,535 — picks the right **program** on that machine.',
        'Some numbers are conventions everyone follows: 443 for HTTPS, 80 for plain HTTP, 22 for SSH, 5432 for PostgreSQL, 27017 for MongoDB. Development servers pick their own: 3000, 5173, 8080.',
      ],
      detail: [
        table(['Port', 'Usually'], ['80', 'HTTP'], ['443', 'HTTPS'], ['22', 'SSH (log in to a server)'], ['5432', 'PostgreSQL'], ['27017', 'MongoDB'], ['3000 / 5173 / 8080', 'development servers']),
        callout('picture', 'The IP address is the building; the port is the flat number. The postman needs both.'),
        keys('IP address → the machine. Port → the program on it.'),
      ],
      scene: { nodes: server({ p443: 'active' }), links: portLinks, flows: [flow(['client', 'srv', 'p443'], { kind: 'req', label: ['to :443', 'web server'], every: 4 })] },
    },
    {
      short: 'Reading :5173',
      beat: 'technique',
      title: 'Reading an address with a port in it',
      body: [
        '`http://localhost:5173` means: use HTTP, go to this computer, and talk to whatever program is listening on port 5173 (Vite’s default for its dev server). When a URL has no port, the browser uses the default: 443 for `https://`, 80 for `http://` — that’s why you never type them.',
        'A program **listens** on a port; only one program can listen on a given port at a time.',
      ],
      code: { file: 'urls', lang: 'text', code: `http://localhost:5173/      → this computer, port 5173\nhttp://localhost:3000/api   → this computer, port 3000\nhttps://example.com/        → example.com, port 443 (default)\nhttps://example.com:443/    → the same thing, spelled out`, hl: [1, 3] },
      scene: { nodes: server({ p3000: 'active' }), links: portLinks, flows: [flow(['client', 'srv', 'p3000'], { kind: 'req', label: ['to :3000', 'Node app'], every: 4 })] },
    },
    {
      short: 'In use',
      beat: 'problem',
      title: '“address already in use”',
      body: [
        'You start your server and it crashes at once: `Error: listen EADDRINUSE: address already in use :::3000`. Another program is already listening on port 3000 — and only one can.',
        'Nine times out of ten it’s **your own server**, still running in another terminal (or a tab you forgot), from earlier.',
      ],
      check: {
        q: 'You run `node server.js` and get `EADDRINUSE … :3000`. What’s the most likely cause?',
        options: ['Port 3000 is broken on your computer', 'Another program — often your own earlier server — is already listening on port 3000', 'Your internet connection is down', 'Node.js needs reinstalling'],
        answer: 1,
        explain: 'Only one program can listen on a port. Find the terminal where the old server is running and stop it with Ctrl+C — or start the new one on another port.',
      },
      code: { file: 'terminal', lang: 'bash', code: `$ node server.js\nError: listen EADDRINUSE: address already in use :::3000\n\n# who is using port 3000?\n$ lsof -i :3000                   # macOS / Linux\n$ netstat -ano | findstr :3000    # Windows`, err: [2], hl: [5, 6] },
      scene: {
        nodes: { ...server({ p3000: 'error' }), newApp: box(480, 500, 'node server.js (new)', { sub: 'EADDRINUSE', icon: 'node', tone: 'danger', w: 230, state: 'error' }) },
        links: [...portLinks, link('newApp', 'p3000', { tone: 'danger', state: 'error', label: 'taken' })],
      },
    },
    {
      short: 'TCP',
      beat: 'technique',
      title: 'TCP: a reliable conversation on top of IP',
      body: [
        'IP can lose and reorder packets. [[tcp|TCP]] fixes that. It opens a connection with a three-message **handshake** (SYN, SYN-ACK, ACK), numbers every piece of data, has the receiver confirm what arrived, resends anything that didn’t, and hands it all to the program in order.',
        'The price is time: the handshake costs a full round trip before any data flows, and waiting for a lost packet holds up everything behind it. HTTP has always run on TCP — until HTTP/3.',
      ],
      detail: [walk(['SYN', 'Laptop: “Can we talk? My numbers start at x.”'], ['SYN-ACK', 'Server: “Yes — mine start at y, and I got x.”'], ['ACK', 'Laptop: “Got y.” The connection is open.'], ['Data', 'Numbered, confirmed, resent if lost, delivered in order.']), keys('TCP = reliable and ordered, at the cost of a round trip to start.')],
      scene: {
        nodes: { client: box(180, 300, 'Your laptop', { icon: 'browser', tone: 'client', w: 190 }), srv: box(820, 300, 'Server :443', { icon: 'server', tone: 'server', w: 190, state: 'active' }) },
        links: [link('client', 'srv', { state: 'active' })],
        flows: [
          flow(['client', 'srv'], { kind: 'req', label: 'SYN', every: 5.4 }),
          flow(['srv', 'client'], { kind: 'res', label: 'SYN-ACK', every: 5.4, offset: 1.4 }),
          flow(['client', 'srv'], { kind: 'req', label: 'ACK', every: 5.4, offset: 2.8 }),
        ],
      },
    },
    {
      short: 'UDP',
      beat: 'tradeoff',
      title: 'UDP: fast, no promises',
      body: [
        '**UDP** sends packets with a port number and nothing else: no handshake, no confirmations, no resending. Lost is lost. That sounds worse — but for a video call or an online game, a late packet is useless anyway; better to skip it and play the next one.',
        'DNS lookups use UDP because they’re one small question and one small answer. And the newest version of HTTP, **HTTP/3**, runs over QUIC, which is built on UDP and does its own reliability more cleverly than TCP.',
      ],
      detail: [table(['', 'TCP', 'UDP'], ['Connection', 'handshake first', 'none'], ['Lost data', 'resent', 'gone'], ['Order', 'guaranteed', 'not guaranteed'], ['Used by', 'HTTP/1.1, HTTP/2, SSH, databases', 'DNS, video calls, games, HTTP/3 (QUIC)']), keys('TCP when every byte matters; UDP when speed matters more than the odd lost packet.')],
      scene: {
        nodes: { client: box(180, 300, 'Video call', { icon: 'phone', tone: 'client', w: 190 }), srv: box(820, 300, 'Friend', { icon: 'user', tone: 'client', w: 190 }) },
        links: [link('client', 'srv', { tone: 'warn' })],
        flows: [flow(['client', 'srv'], { kind: 'data', label: 'frame 41', every: 1.6 }), flow(['client', 'srv'], { kind: 'data', label: 'frame 42 (lost)', every: 1.6, offset: 0.5, fail: true })],
      },
    },
    {
      short: 'DNS',
      beat: 'technique',
      title: 'DNS: turning names into addresses',
      body: [
        'People remember `asha-bakery.com`; packets need `203.0.113.10`. [[dns|DNS]] translates. Your computer asks a **resolver** (run by your ISP, or a public one like Cloudflare’s 1.1.1.1 or Google’s 8.8.8.8).',
        'If the resolver doesn’t already know, it asks a **root** server where `.com` names are kept, asks the **.com** server which nameserver holds `asha-bakery.com`, then asks **that** nameserver for the address — and remembers the answer for next time.',
      ],
      detail: [walk(['1', 'Laptop → resolver: “asha-bakery.com?”'], ['2', 'Resolver → root: “who handles .com?”'], ['3', 'Resolver → .com: “who handles asha-bakery.com?”'], ['4', 'Resolver → that nameserver: “its address?” → 203.0.113.10'], ['5', 'The answer is cached by the resolver, your OS and your browser.']), keys('A resolver asks root → TLD → the domain’s own nameserver.', 'Answers are cached, so most lookups take a millisecond.')],
      scene: {
        nodes: dns({ res: 'active', auth: 'ok' }),
        links: dnsLinks,
        flows: [
          flow(['you', 'res'], { kind: 'req', label: 'asha-bakery.com?', every: 6.4 }),
          flow(['res', 'root'], { kind: 'req', label: '.com?', back: 'res', every: 6.4, offset: 0.9 }),
          flow(['res', 'tld'], { kind: 'req', label: 'asha-bakery?', back: 'res', every: 6.4, offset: 2.1 }),
          flow(['res', 'auth'], { kind: 'req', label: 'address?', back: 'res', backLabel: '203.0.113.10', every: 6.4, offset: 3.3 }),
        ],
      },
    },
    {
      short: 'Records',
      beat: 'technique',
      title: 'The DNS records you’ll actually set',
      body: [
        'When you buy a domain, the company you bought it from (the **registrar**) gives you a page of DNS **records** to edit. Each record is one fact about the name. Connecting your domain to a host like Vercel, Netlify or Render means adding the one or two records their dashboard shows you.',
        'You’ll mostly meet four kinds: an **A** record points a name at an IPv4 address, **AAAA** at an IPv6 address, a **CNAME** points a name at *another name*, and a **TXT** record holds text — often to prove to a service that you own the domain.',
      ],
      code: { file: 'DNS records', lang: 'text', code: `Type   Name   Value                      TTL\nA      @      76.76.21.21                3600\nCNAME  www    my-site.netlify.app        3600\nMX     @      mail.example-mail.com      3600\nTXT    @      "site-verification=abc123" 3600`, hl: [2, 3] },
      detail: [table(['Record', 'Points a name to', 'Typical use'], ['A / AAAA', 'an IPv4 / IPv6 address', 'the bare domain (`@`)'], ['CNAME', 'another name', '`www` → your host’s name'], ['MX', 'a mail server', 'email for the domain'], ['TXT', 'text', 'proving you own it']), callout('tip', '`@` means the bare domain itself (`asha-bakery.com`). Copy the exact values your host shows you — the numbers above are only an example.'), keys('A → address, CNAME → another name, MX → mail, TXT → proof.')],
      scene: {
        nodes: {
          name: chip(180, 300, 'asha-bakery.com', { tone: 'net', icon: 'globe', state: 'active' }),
          a: chip(560, 130, 'A → 76.76.21.21', { tone: 'net' }),
          cname: chip(560, 250, 'CNAME www → my-site.netlify.app', { tone: 'net' }),
          mx: chip(560, 370, 'MX → mail server', { tone: 'neutral' }),
          txt: chip(560, 490, 'TXT → verification', { tone: 'neutral' }),
          host: db(890, 300, 'Nameserver', { items: ['A', 'CNAME', 'MX', 'TXT'], tone: 'net', w: 170 }),
        },
        links: [link('name', 'a', { arrow: false }), link('name', 'cname', { arrow: false }), link('name', 'mx', { arrow: false }), link('name', 'txt', { arrow: false }), link('host', 'a', { style: 'dashed', arrow: false })],
      },
    },
    {
      short: 'Not yet',
      beat: 'insight',
      title: 'Why a new domain “doesn’t work yet”',
      body: [
        'You change a record, refresh, and nothing happens — or it works on your phone but not your laptop. DNS answers are **cached** everywhere: by resolvers, by your operating system, by your browser. Each record has a [[ttl|TTL]] in seconds saying how long it may be kept. Until old copies expire, some people see the old answer.',
        'So after a change, wait, and check what the world sees with a lookup tool rather than your browser. Lowering the TTL a day before a planned move makes the switch faster.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ nslookup asha-bakery.com          # Windows, macOS, Linux\n$ dig asha-bakery.com +short        # macOS / Linux\n76.76.21.21\n$ dig @1.1.1.1 asha-bakery.com +short   # ask one resolver directly`, hl: [1, 2, 4] },
      scene: { nodes: dns({ res: 'busy', you: 'error' }), links: dnsLinks, flows: [flow(['you', 'res'], { kind: 'req', label: 'asha-bakery.com?', back: 'res', backLabel: 'old address (cached)', every: 4.4 })] },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Look things up yourself',
      body: [
        'In a terminal: `nslookup example.com` (which address?), then `curl -I https://example.com` (connect to port 443 and print only the response headers). Start a dev server later in the course and visit `http://localhost:` plus its port; start a second copy on the same port and read the error.',
        'If you own a domain, open your registrar’s DNS page and find its A and CNAME records.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: paste the DNS records your host asks for and ask “what does each record do?” — then compare with the table in this lesson.' },
      code: { file: 'terminal', lang: 'bash', code: `$ nslookup example.com\n$ curl -I https://example.com\nHTTP/2 200\ncontent-type: text/html`, hl: [1, 2] },
      scene: { nodes: dns({ res: 'ok', you: 'ok', auth: 'ok' }), links: dnsLinks, flows: [flow(['you', 'res'], { kind: 'req', label: 'example.com?', back: 'res', backLabel: 'address', every: 4 })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Ports, TCP and DNS',
      body: [
        'The IP address finds the machine; the {server:port} finds the program — 443 for HTTPS, your dev server on 3000 or 5173. Only one program can listen on a port: `EADDRINUSE` usually means your old server is still running.',
        '{client:TCP} makes IP reliable and ordered with a handshake, confirmations and resends; {warn:UDP} skips all that for speed. {net:DNS} turns names into addresses through a resolver, and caches answers for a record’s TTL — so changes take a while to reach everyone. A, CNAME, MX and TXT are the records you’ll set.',
      ],
      scene: { nodes: server(), links: portLinks },
    },
  ],
});
