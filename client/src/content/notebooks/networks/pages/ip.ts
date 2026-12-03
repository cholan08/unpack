import { box, code, definePage, exam, mini, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'IPv4 Addresses',
        ul(
          'The __network layer__ moves packets between networks using **IP addresses**.',
          'An IPv4 address is __32 bits__, written as four numbers 0–255: `192.168.1.23` (dotted decimal).',
          'Each address = a __network part__ + a __host part__. The split is set by the subnet mask (or CIDR prefix).',
          'About __4.3 billion__ (2³²) addresses in total — not enough for every device.',
        ),
        mini('One address, two parts', ['', 'network', 'host'], [['192.168.1.23 /24', '192.168.1', '.23']], 'blue'),
      ),
      sec(
        'Classes (the old scheme)',
        table(
          ['Class', 'First number', 'Default mask', 'Used for'],
          [
            ['A', '1 – 126', '/8 (255.0.0.0)', 'huge networks'],
            ['B', '128 – 191', '/16 (255.255.0.0)', 'medium'],
            ['C', '192 – 223', '/24 (255.255.255.0)', 'small'],
            ['D', '224 – 239', '—', '__multicast__'],
            ['E', '240 – 255', '—', 'reserved'],
          ],
        ),
        p('`127.x.x.x` is __loopback__ (`127.0.0.1` = this machine). Classes were replaced by __CIDR__ in 1993, but still come up in exams.'),
      ),
    ),
    row(
      sec(
        'Private and Special Addresses',
        table(
          ['Range', 'Meaning'],
          [
            ['`10.0.0.0/8`', 'private'],
            ['`172.16.0.0/12`', 'private (172.16 – 172.31)'],
            ['`192.168.0.0/16`', 'private (home routers)'],
            ['`127.0.0.0/8`', 'loopback (localhost)'],
            ['`169.254.0.0/16`', 'link-local: “no DHCP answer”'],
            ['`203.0.113.0/24`', 'reserved for documentation'],
          ],
        ),
        p('__Private__ addresses work only inside a network; routers on the internet won’t forward them.'),
      ),
      sec(
        'Subnetting and CIDR',
        ul(
          '**CIDR** writes the network part as a prefix length: `/24` = the first 24 bits are the network.',
          'Hosts in a subnet = 2^{(32 − prefix)}, minus 2 (the __network__ address and the __broadcast__ address).',
          'Subnetting splits one network into smaller ones by __borrowing host bits__.',
        ),
        table(
          ['Prefix', 'Mask', 'Addresses', 'Usable hosts'],
          [
            ['/24', '255.255.255.0', '256', '254'],
            ['/25', '255.255.255.128', '128', '126'],
            ['/26', '255.255.255.192', '64', '62'],
            ['/30', '255.255.255.252', '4', '2'],
          ],
          { small: true },
        ),
        box('`192.168.1.0/26` → hosts `.1` – `.62`, broadcast `.63`'),
      ),
    ),
    row(
      sec(
        'IPv6',
        ul(
          '__128 bits__, written as 8 groups of 4 hex digits: `2001:0db8:0000:0000:0000:0000:0000:0001`.',
          'Shorten: drop leading zeros in a group, and replace __one__ run of all-zero groups with `::` → `2001:db8::1`.',
          'About 3.4 × 10^{38} addresses: enough for every device, no NAT needed.',
          'Special: `::1` loopback, `fe80::/10` link-local, `2001:db8::/32` documentation.',
        ),
        pairs(['Header', 'simpler, fixed 40 bytes'], ['Config', 'devices can set their own address (SLAAC)'], ['Today', 'most networks run IPv4 and IPv6 side by side (dual stack)']),
      ),
      sec(
        'NAT',
        ul(
          '**Network Address Translation**: a router swaps private source addresses for its __one public address__ on the way out, and back on the way in.',
          'It tracks connections by __port__ (PAT), so many devices share one public IP.',
          'It saved IPv4 — but devices behind NAT can’t easily be reached from outside.',
        ),
        sketch({
          w: 440,
          h: 120,
          nodes: [
            { id: 'a', x: 60, y: 30, w: 104, h: 34, text: '192.168.1.23', size: 12, icon: 'laptop' },
            { id: 'b', x: 60, y: 90, w: 104, h: 34, text: '192.168.1.24', size: 12 },
            { id: 'r', x: 230, y: 60, w: 96, h: 40, text: 'Router\n(NAT)', bold: true, tone: 'blue' },
            { id: 's', x: 380, y: 60, w: 104, h: 40, text: 'Server', icon: 'server', tone: 'green' },
          ],
          edges: [
            { from: 'a', to: 'r' },
            { from: 'b', to: 'r' },
            { from: 'r', to: 's', label: 'from 198.51.100.7', ly: -12 },
          ],
        }),
      ),
    ),
    row(
      sec(
        'See Your Own Addresses',
        code(
        `$ ipconfig                  # Windows
         $ ip addr                   # Linux
         $ ipconfig getifaddr en0    # macOS (Wi-Fi)
         $ curl ifconfig.me          # your public address`,
        ),
      ),
      exam(
        'IPv4 = 32 bits, 4 octets; IPv6 = 128 bits, hex, `::` once.',
        'Private: `10/8`, `172.16/12`, `192.168/16`; loopback `127.0.0.1`.',
        'Usable hosts = 2^{32 − prefix} − 2 (network + broadcast).',
        'NAT/PAT: many private devices share one public IP using ports.',
        'Classes A–E are history; CIDR replaced them.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'An address gets the packet to the machine; everything else is detail.',
});
