import { box, cards, code, definePage, exam, nums, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'HTTP and HTTPS',
        ul(
          '**HTTP** = the request–response language of the web: the client asks (`GET /menu`), the server answers (`200 OK` + HTML).',
          'Plain HTTP (port __80__) is readable by anyone on the path.',
          '**HTTPS** (port __443__) = HTTP inside a **TLS** connection: __encrypted__, __tamper-proof__, and the server proves who it is with a __certificate__.',
          'Today almost every site uses HTTPS; browsers warn on plain HTTP.',
        ),
        table(['Version', 'Runs on', 'Key idea'], [['HTTP/1.1', 'TCP', 'one request at a time per connection'], ['HTTP/2', 'TCP', 'many requests at once on one connection'], ['HTTP/3', 'QUIC (UDP)', 'no head-of-line blocking, faster setup']], { small: true }),
      ),
      sec(
        'How DNS Resolves a Name',
        sketch({
          w: 430,
          h: 196,
          nodes: [
            { id: 'pc', x: 50, y: 98, w: 80, h: 38, text: 'Your PC', icon: 'laptop' },
            { id: 'res', x: 190, y: 98, w: 96, h: 40, text: 'Resolver', bold: true, tone: 'blue' },
            { id: 'root', x: 365, y: 26, w: 110, h: 34, text: 'Root', tone: 'yellow' },
            { id: 'tld', x: 365, y: 98, w: 110, h: 34, text: '.com TLD', tone: 'yellow' },
            { id: 'auth', x: 365, y: 170, w: 110, h: 34, text: 'Authoritative', tone: 'green' },
          ],
          edges: [
            { from: 'pc', to: 'res', label: '1', ly: -10, arrow: 'both' },
            { from: 'res', to: 'root', label: '2', ly: -8, arrow: 'both' },
            { from: 'res', to: 'tld', label: '3', ly: -10, arrow: 'both' },
            { from: 'res', to: 'auth', label: '4', ly: 10, arrow: 'both' },
          ],
        }),
        nums('PC asks the **resolver** (recursive query)', 'Resolver asks a **root** server → “ask the .com servers”', 'Asks the **.com TLD** → “ask ns1.example-dns.com”', 'Asks the **authoritative** server → the IP address'),
        p('Answers are __cached__ for the record’s **TTL** — usually the whole lookup is skipped. DNS uses port __53__, mostly over UDP.'),
      ),
    ),
    row(
      sec(
        'DNS Record Types',
        table(
          ['Record', 'Maps', 'Example'],
          [
            ['A', 'name → IPv4', '`example.com → 203.0.113.10`'],
            ['AAAA', 'name → IPv6', '`example.com → 2001:db8::1`'],
            ['CNAME', 'name → another name', '`www → example.com`'],
            ['MX', 'domain → mail server', '`→ mail.example.com`'],
            ['TXT', 'name → text', 'ownership checks, SPF'],
            ['NS', 'domain → its nameservers', '`→ ns1.example-dns.com`'],
          ],
        ),
      ),
      sec(
        'Email: SMTP, POP3, IMAP',
        cards(
          { label: 'SMTP', sub: 'send', tone: 'blue', points: ['Sends mail to servers and __between__ servers', 'Ports 25 (server↔server), 587 (you → your server)'] },
          { label: 'POP3', sub: 'download', tone: 'yellow', points: ['Downloads mail to __one device__', 'Usually deletes it from the server · port 110 / 995'] },
          { label: 'IMAP', sub: 'sync', tone: 'green', points: ['Mail __stays on the server__, synced to every device', 'Port 143 / 993 (TLS)'] },
        ),
      ),
    ),
    row(
      [
        sec(
          'FTP and DHCP',
          pairs(
            ['**FTP**', 'old file transfer protocol, ports 20/21, __unencrypted__ — use SFTP (over SSH) instead'],
            ['**DHCP**', 'hands a joining device its IP address, mask, gateway and DNS server (UDP 67/68)'],
          ),
          box('DHCP = **DORA**: Discover → Offer → Request → Acknowledge'),
        ),
        sec('Other Ports Worth Knowing', table(['Port', 'Protocol'], [['22', 'SSH / SFTP'], ['53', 'DNS'], ['80 / 443', 'HTTP / HTTPS'], ['587', 'SMTP submission'], ['993', 'IMAP over TLS']], { small: true })),
      ],
      exam(
        'HTTP = request/response; HTTPS = HTTP over TLS (443): encrypted + certificate.',
        'DNS: resolver → root → TLD → authoritative; cached for TTL; port 53.',
        'A = IPv4, AAAA = IPv6, CNAME = alias, MX = mail, TXT = text, NS = nameservers.',
        'SMTP sends; POP3 downloads (one device); IMAP syncs (all devices).',
        'DHCP gives out addresses: DORA.',
      ),
      [1, 1.1],
    ),
    row(
      sec(
        'Try It',
        code(
        `$ nslookup example.com
         $ dig example.com A +short
         $ dig example.com MX
         $ curl -I https://example.com     # response headers only`,
        ),
      ),
      sec('Remember', p('Every protocol on this page is just an agreement about __what to send, in what order__. Learn the agreement and the error messages start making sense.')),
      [1.2, 1],
    ),
  ],
  quote: 'Names for people, numbers for machines — DNS sits in between.',
});
