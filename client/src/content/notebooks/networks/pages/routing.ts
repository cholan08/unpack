import { box, cards, code, definePage, exam, mini, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'What Routing Is',
        ul(
          '**Routing** = choosing the next hop for each packet so it gets closer to its destination.',
          'Each router only decides __one hop__; no router knows the full path.',
          'Routers keep a **routing table**: which networks are reachable through which neighbour.',
        ),
        sketch({
          w: 440,
          h: 140,
          nodes: [
            { id: 'a', x: 40, y: 70, w: 70, h: 36, text: 'You', icon: 'laptop' },
            { id: 'r1', x: 150, y: 70, w: 56, h: 36, text: 'R1', bold: true, tone: 'blue' },
            { id: 'r2', x: 260, y: 26, w: 56, h: 36, text: 'R2', bold: true, tone: 'blue' },
            { id: 'r3', x: 260, y: 114, w: 56, h: 36, text: 'R3', bold: true, tone: 'blue' },
            { id: 's', x: 390, y: 70, w: 76, h: 36, text: 'Server', icon: 'server', tone: 'green' },
          ],
          edges: [
            { from: 'a', to: 'r1' },
            { from: 'r1', to: 'r2' },
            { from: 'r1', to: 'r3', dash: true },
            { from: 'r2', to: 's' },
            { from: 'r3', to: 's', dash: true },
          ],
        }, 'Two routes; if R2 fails, traffic moves to R3.'),
      ),
      sec(
        'Routing Tables',
        mini(
          'R1’s table',
          ['Destination', 'Next hop', 'Interface', 'Metric'],
          [
            ['192.168.1.0/24', 'direct', 'eth0', '0'],
            ['10.20.0.0/16', '10.0.0.2 (R2)', 'eth1', '2'],
            ['10.20.5.0/24', '10.0.0.3 (R3)', 'eth2', '3'],
            ['0.0.0.0/0', '10.0.0.1', 'eth1', '—'],
          ],
          'blue',
        ),
        ul(
          '**Longest prefix match**: if several rows fit, the most specific (longest prefix) wins → `10.20.5.7` goes via R3.',
          '`0.0.0.0/0` is the **default route**: “anything else, send here” (your home router’s only real rule).',
          '**Metric** = cost of a route (hops, bandwidth, delay); lower is better.',
        ),
      ),
    ),
    row(
      sec(
        'Static vs Dynamic Routing',
        table(
          ['', 'Static', 'Dynamic'],
          [
            ['Who sets routes', 'an admin, by hand', 'routers, using a __protocol__'],
            ['When links fail', 'nothing changes until someone fixes it', '__adapts__ automatically'],
            ['Overhead', 'none', 'routers exchange messages'],
            ['Good for', 'small, stable networks; default routes', 'anything big or changing'],
          ],
        ),
      ),
      sec(
        'Distance Vector vs Link State',
        cards(
          { label: 'Distance vector', sub: 'e.g. RIP', tone: 'yellow', points: ['Each router tells __neighbours__ its whole table', '“Routing by rumour” — knows distance + direction only', 'Bellman–Ford; slow to converge; __count-to-infinity__ problem'] },
          { label: 'Link state', sub: 'e.g. OSPF', tone: 'green', points: ['Each router floods its __links__ to everyone', 'Every router builds the __full map__', 'Dijkstra’s shortest path; fast convergence'] },
        ),
      ),
    ),
    row(
      sec(
        'RIP, OSPF, BGP',
        table(
          ['Protocol', 'Type', 'Metric', 'Used'],
          [
            ['RIP', 'distance vector (IGP)', 'hop count, max 15', 'small/old networks'],
            ['OSPF', 'link state (IGP)', 'cost (bandwidth)', 'inside large organisations'],
            ['BGP', 'path vector (__EGP__)', 'policies, AS path', '__between__ networks: the internet'],
          ],
        ),
        ul(
          '**IGP** (interior) = routing __inside__ one organisation’s network.',
          '**BGP** connects **autonomous systems** (ASes: ISPs, clouds, big companies) — it is how the internet’s networks agree on routes.',
          'A BGP mistake can send a big service offline worldwide for hours.',
        ),
      ),
      exam(
        'Routing = pick the next hop; each router sees one hop.',
        'Longest prefix match; `0.0.0.0/0` = default route.',
        'Static = by hand; dynamic = protocols adapt to failures.',
        'RIP = distance vector (hops ≤ 15); OSPF = link state (Dijkstra); BGP = path vector between ASes.',
        '`traceroute` / `tracert` shows the hops.',
      ),
      [1.2, 1],
    ),
    row(
      sec(
        'See Routing Yourself',
        code(
        `$ traceroute example.com    # macOS / Linux
         $ tracert example.com       # Windows
         $ ip route                  # Linux: your routing table
         $ netstat -rn               # macOS / Windows: routing table`,
        ),
      ),
      sec('Your Laptop’s Table', box('Your laptop’s routing table is tiny: your own network, and a default route to the home router. The hard work happens in your ISP and beyond.')),
      [1.2, 1],
    ),
  ],
  quote: 'No router knows the way — each one only knows the next step.',
});
