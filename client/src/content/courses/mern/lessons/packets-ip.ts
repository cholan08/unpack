import { box, callout, chip, choice, defineLesson, defineSandbox, flow, fmt, keys, link, range, table, walk, zone } from '@/content/dsl';
import type { LinkSpec, NodeSpec } from '@/engine/types';

/* ---------- layout: your home network on the left, the internet in the middle, the server on the right ---------- */
type N = 'laptop' | 'phone' | 'home' | 'isp' | 'r1' | 'r2' | 'srv';
const net = (on: Partial<Record<N, NodeSpec['state']>> = {}, o: { srvSub?: string; homeSub?: string } = {}) => ({
  zh: zone(165, 300, 290, 470, 'Your home network', { tone: 'neutral', icon: 'globe' }),
  laptop: box(165, 180, 'Laptop', { sub: '192.168.1.23', icon: 'browser', tone: 'client', w: 200, state: on.laptop }),
  phone: box(165, 300, 'Phone', { sub: '192.168.1.24', icon: 'phone', tone: 'client', w: 200, state: on.phone }),
  home: box(165, 450, 'Home router', { sub: o.homeSub ?? 'public 198.51.100.7', icon: 'network', tone: 'net', w: 260, state: on.home }),
  isp: chip(430, 450, 'ISP router', { tone: 'net', icon: 'network', state: on.isp }),
  r1: chip(600, 300, 'router', { tone: 'net', icon: 'network', state: on.r1 }),
  r2: chip(720, 150, 'router', { tone: 'net', icon: 'network', state: on.r2 }),
  srv: box(860, 380, 'Server', { sub: o.srvSub ?? '203.0.113.10', icon: 'server', tone: 'server', w: 200, state: on.srv }),
});
const netLinks = (o: Partial<LinkSpec> = {}): LinkSpec[] => [
  link('laptop', 'home', { arrow: false, route: 'left' }),
  link('phone', 'home', { arrow: false }),
  link('home', 'isp', { arrow: false, ...o }),
  link('isp', 'r1', { arrow: false, ...o }),
  link('r1', 'r2', { arrow: false, ...o }),
  link('r2', 'srv', { arrow: false, ...o }),
  link('r1', 'srv', { arrow: false, style: 'dashed' }),
];
const trip = ['laptop', 'home', 'isp', 'r1', 'r2', 'srv'];

/* ---------- the sandbox: how far, and by what route ---------- */
const FIBRE = 200_000; // km/s: light in glass, about two-thirds of its speed in a vacuum
const LIGHT = 300_000; // km/s: radio through space
const GEO = 35_786; // km: height of a geostationary satellite
const sandbox = defineSandbox({
  intro: 'Move the server further away, and switch between undersea fibre and a geostationary satellite.',
  controls: [
    range('km', 'Distance to the server', { min: 10, max: 18_000, value: 7_200, log: true, unit: 'km', format: fmt }),
    choice('via', 'Route', [
      ['fibre', 'cables (fibre)'],
      ['geo', 'GEO satellite'],
    ]),
  ],
  compute: (v) => {
    const km = Number(v.km);
    const geo = v.via === 'geo';
    // the minimum round trip physics allows: out and back. Real networks add routing, queues and processing on top.
    const oneWayMs = geo ? ((2 * GEO) / LIGHT) * 1000 + (km / FIBRE) * 1000 * 0.1 : (km / FIBRE) * 1000;
    const rtt = Math.max(1, Math.round(2 * oneWayMs));
    const hops = geo ? 6 : Math.min(30, 4 + Math.round(Math.log2(1 + km / 50) * 2));
    const nodes = net({ r1: 'active', r2: 'active', srv: 'active' }, { srvSub: `${fmt(km)} km away` });
    if (geo) Object.assign(nodes, { sat: chip(500, 90, 'satellite · 35,786 km up', { tone: 'warn', icon: 'globe', state: 'active' }) });
    const links = geo ? [...netLinks({ state: 'off' }), link('isp', 'sat', { tone: 'warn' }), link('sat', 'srv', { tone: 'warn' })] : netLinks({ state: 'active' });
    return {
      scene: { nodes, links, flows: [flow(geo ? ['laptop', 'home', 'isp', 'sat', 'srv'] : trip, { kind: 'req', label: 'packet', back: 'res', every: 4.6 })] },
      metrics: { rtt, hops },
      note:
        rtt < 20
          ? `About **${rtt} ms** there and back: the same city feels instant.`
          : geo
            ? `At least **${rtt} ms**: each way the signal climbs 35,786 km to the satellite and back down. That delay is why video calls over old satellite links feel laggy (newer low-orbit satellites fly far lower).`
            : `At least **${rtt} ms** there and back — just light travelling ${fmt(km)} km through glass, twice. Real trips take longer: routes aren’t straight, and every router adds a little.`,
      tone: rtt > 300 ? 'danger' : rtt > 120 ? 'warn' : 'ok',
    };
  },
});

export default defineLesson({
  metrics: [
    { id: 'rtt', label: 'Round trip (at least)', unit: 'ms', better: 'lower' },
    { id: 'hops', label: 'Router hops (about)', better: 'lower' },
  ],
  legend: { req: 'packet', res: 'reply' },
  goals: [
    { text: 'Why messages travel as packets', step: 1 },
    { text: 'What an IP address is', step: 2 },
    { text: 'Your home router and private addresses', step: 3 },
    { text: 'How routers find the way, hop by hop', step: 4 },
    { text: 'Why distance costs time', step: 8 },
  ],
  steps: [
    {
      short: 'Packets',
      beat: 'setup',
      title: 'A message is cut into packets',
      body: [
        'When you load a page or send a photo, the data doesn’t travel as one piece. It’s cut into small [[packet|packets]] — usually at most about 1,500 bytes each — and every packet carries a little label at the front, the **header**: where it’s from and where it’s going.',
        'Packets travel independently, may take different routes, and are put back together at the other end. If one gets lost, only that one needs sending again.',
      ],
      detail: [callout('picture', 'Like sending a book by post one page per envelope, each envelope addressed and numbered. The post office routes each one separately; the reader puts the pages back in order.'), keys('Data travels as many small packets.', 'Each packet’s header says where it’s from and where it’s going.')],
      scene: { nodes: net({ laptop: 'active' }), links: netLinks(), flows: [flow(trip, { kind: 'req', label: 'packet 1 of 340', every: 2.2 }), flow(trip, { kind: 'req', label: 'packet 2', every: 2.2, offset: 0.7 })] },
    },
    {
      short: 'IP addresses',
      beat: 'technique',
      title: 'Every device on a network has an address',
      body: [
        'For packets to be delivered, every device needs an address: its [[ip|IP address]]. The common kind, **IPv4**, is four numbers from 0 to 255: `203.0.113.10`. That allows about 4.3 billion addresses — fewer than the devices on Earth.',
        '**IPv6** fixes that with much longer addresses (`2001:db8:85a3::8a2e:370:7334`) and a practically endless supply. Today most of the internet speaks both.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `# your own addresses\n$ ipconfig            # Windows\n$ ip addr             # Linux\n$ ipconfig getifaddr en0   # macOS (Wi-Fi)`, hl: [2, 3, 4] },
      detail: [table(['', 'IPv4', 'IPv6'], ['Looks like', '`192.168.1.23`', '`2001:db8::1`'], ['Size', '32 bits', '128 bits'], ['How many', '~4.3 billion', 'about 3.4 × 10³⁸']), keys('An IP address is where a packet is delivered.', 'IPv4 ran short; IPv6 has room for everything.')],
      scene: { nodes: net({ laptop: 'ok', srv: 'ok' }), links: netLinks() },
    },
    {
      short: 'Home router',
      beat: 'technique',
      title: 'Your home network hides behind one public address',
      body: [
        'At home, your router gives each device a **private** address — `192.168.x.x` or `10.x.x.x` — that only means something inside your network. The router itself has one **public** address on the internet.',
        'When your laptop sends a packet out, the router swaps the private “from” address for its public one, remembers which device asked, and passes replies back to the right device. This trick is [[nat|NAT]] (network address translation), and it’s why billions of devices can share IPv4.',
      ],
      check: {
        q: 'Your laptop’s address is 192.168.1.23. You visit a website. Which address does the website see your request coming from?',
        options: ['192.168.1.23 — your laptop’s address', 'Your home router’s public address', 'The website can’t see any address', '127.0.0.1'],
        answer: 1,
        explain: '192.168.x.x addresses are private: they mean nothing outside your home. Your router rewrites outgoing packets with its own public address (NAT) and sends replies back to your laptop.',
      },
      scene: {
        nodes: net({ home: 'active' }, { homeSub: 'swaps in 198.51.100.7' }),
        links: netLinks(),
        flows: [flow(['laptop', 'home'], { kind: 'req', label: 'from 192.168.1.23', every: 4 }), flow(['home', 'isp', 'r1', 'r2', 'srv'], { kind: 'req', label: 'from 198.51.100.7', every: 4, offset: 1 })],
      },
    },
    {
      short: 'Routers',
      beat: 'technique',
      title: 'Routers pass packets on, hop by hop',
      body: [
        'No single machine knows the whole route. Each [[router|router]] looks at a packet’s destination address, checks its own table of “for addresses like this, hand it to that neighbour”, and passes it one step closer. That step is a **hop**; a packet across the world takes perhaps 10–20 of them.',
        'If a link breaks, routers learn a new way around it within seconds to minutes — which is why the internet keeps working when parts of it fail.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ traceroute example.com     # macOS / Linux\n$ tracert example.com        # Windows\n 1  192.168.1.1     2 ms   (your router)\n 2  10.40.0.1       9 ms   (your ISP)\n …\n 12  203.0.113.10  118 ms (the server)`, hl: [1, 2] },
      detail: [walk(['Your router', 'Not for this network → send to the ISP.'], ['ISP routers', 'Pass it towards the network that owns the address.'], ['Between networks', 'Big networks agree routes with each other (a protocol called BGP).'], ['Last router', 'Delivers it to the server.']), keys('Each router only knows the next hop.', 'The route adapts when links fail.')],
      scene: { nodes: net({ isp: 'active', r1: 'active', r2: 'active' }), links: netLinks({ state: 'active' }), flows: [flow(trip, { kind: 'req', label: ['', 'hop 1', 'hop 2', 'hop 3', 'hop 4'], every: 4.6, dwell: 0.3 })] },
    },
    {
      short: 'Cables',
      beat: 'insight',
      title: 'The internet is mostly cables',
      body: [
        'The “cloud” is physical. Your packet leaves through Wi-Fi or a cable to your router, then fibre to your ISP, then across the networks of big carriers. Between continents almost all of it travels through **undersea fibre-optic cables** — hundreds of them, lying on the ocean floor.',
        'Light in glass moves at about 200,000 km per second. Fast — but the Earth is big, so distance still shows up as delay.',
      ],
      scene: {
        nodes: {
          you: box(150, 300, 'You', { sub: 'Pune', icon: 'browser', tone: 'client', w: 170 }),
          land: chip(390, 300, 'land fibre', { tone: 'net' }),
          sea: chip(620, 300, 'undersea cable', { tone: 'net', icon: 'network' }),
          srv: box(860, 300, 'Server', { sub: 'London', icon: 'server', tone: 'server', w: 170 }),
        },
        links: [link('you', 'land', { arrow: false }), link('land', 'sea', { arrow: false }), link('sea', 'srv', { arrow: false })],
        flows: [flow(['you', 'land', 'sea', 'srv'], { kind: 'req', label: 'packet', back: 'res', every: 4.4 })],
      },
    },
    {
      short: 'Lost packets',
      beat: 'problem',
      title: 'IP delivers… usually',
      body: [
        'IP is a **best effort** service: a busy router with a full queue simply drops packets, and packets on different routes can arrive out of order. IP itself doesn’t notice, doesn’t resend, and doesn’t reorder.',
        'For a web page, every byte must arrive, in order. Something above IP has to number the packets, notice the gaps and ask again. That’s **TCP** — the next lesson.',
      ],
      scene: {
        nodes: net({ r1: 'error' }),
        links: [...netLinks().filter((l) => !(l.from === 'r1' && l.to === 'r2')), link('r1', 'r2', { arrow: false, state: 'error', label: 'full: drop' })],
        flows: [flow(['laptop', 'home', 'isp', 'r1', 'r2'], { kind: 'req', label: 'packet 7', fail: true, every: 3.6 })],
      },
    },
    {
      short: 'localhost',
      beat: 'technique',
      title: 'localhost: an address that never leaves your computer',
      body: [
        '`127.0.0.1` — also called [[localhost|localhost]] — always means “this computer”. Packets sent there never touch the network; the operating system hands them straight back. (In IPv6 it’s `::1`.)',
        'That’s why you’ll open `http://localhost:5173` while building: your browser and your development server are on the same machine. Nobody else can reach it — which is also why sending a friend a `localhost` link never works.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ ping localhost\nPING localhost (127.0.0.1): 56 data bytes\n64 bytes from 127.0.0.1: time=0.05 ms`, hl: [3] },
      scene: {
        nodes: {
          zh: zone(400, 300, 640, 360, 'Your laptop', { tone: 'client', icon: 'browser' }),
          br: box(250, 300, 'Browser', { sub: 'localhost:5173', icon: 'browser', tone: 'client', w: 200 }),
          dev: box(560, 300, 'Dev server', { sub: 'listening on 5173', icon: 'server', tone: 'server', w: 200 }),
          friend: box(860, 300, 'A friend', { sub: 'can’t reach it', icon: 'user', tone: 'danger', w: 180, state: 'error' }),
        },
        links: [link('br', 'dev', { tone: 'client' }), link('friend', 'dev', { state: 'off', tone: 'danger' })],
        flows: [flow(['br', 'dev'], { kind: 'req', label: '0.05 ms', back: 'res', every: 3 })],
      },
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'How far is the server?',
      body: [
        'Distance is time. Drag the server further away and switch the route: the round trip below is the **least** physics allows, before any router or server adds its own delay.',
        'Then try `ping example.com` in your terminal and compare the real number with the minimum.',
      ],
      callout: { kind: 'tip', text: 'This is why big sites put copies of their files in many cities (a CDN): the nearest copy can be only a few milliseconds away. You’ll meet CDNs in the Survive stage.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Packets, IP addresses and routers',
      body: [
        'Data crosses the internet as {net:packets}, each with a header saying where it’s from and where it’s going. Every device has an {client:IP address}; at home, devices share one public address through the router ({net:NAT}). `localhost` (127.0.0.1) never leaves your machine.',
        '{net:Routers} pass packets on hop by hop, each knowing only the next step, over cables that are mostly fibre — undersea between continents. IP is best effort: packets can be lost or reordered, so TCP sits on top. And distance always costs time.',
      ],
      scene: { nodes: net(), links: netLinks(), flows: [flow(trip, { kind: 'req', label: 'packet', back: 'res', every: 4.6 })] },
    },
  ],
});
