import { box, cards, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Ports and Sockets',
        ul(
          'IP delivers to a __machine__; the transport layer delivers to a __program__ on it, chosen by **port number** (16 bits: 0 – 65,535).',
          'A **socket** = IP address + port (+ protocol). A TCP connection is named by four values: __source IP, source port, destination IP, destination port__.',
          'Your browser uses a random high port; the server listens on a well-known one.',
        ),
        table(
          ['Range', 'Name', 'Examples'],
          [
            ['0 – 1023', '__well-known__', '22 SSH, 53 DNS, 80 HTTP, 443 HTTPS'],
            ['1024 – 49151', 'registered', '3306 MySQL, 5432 Postgres, 27017 MongoDB'],
            ['49152 – 65535', 'dynamic / ephemeral', 'the client’s side of a connection'],
          ],
        ),
        box('Only __one__ program can listen on a port → `EADDRINUSE: address already in use`.'),
      ),
      sec(
        'The TCP Three-Way Handshake',
        sketch({
          w: 420,
          h: 250,
          nodes: [
            { id: 'c', shape: 'text', x: 70, y: 14, text: 'Client', bold: true },
            { id: 's', shape: 'text', x: 350, y: 14, text: 'Server', bold: true },
            { id: 'c1', shape: 'point', x: 70, y: 46 },
            { id: 's1', shape: 'point', x: 350, y: 96 },
            { id: 'c2', shape: 'point', x: 70, y: 146 },
            { id: 's2', shape: 'point', x: 350, y: 196 },
            { id: 'c3', shape: 'point', x: 70, y: 222 },
            { id: 's3', shape: 'point', x: 350, y: 240 },
          ],
          edges: [
            { from: 'c1', to: 's1', label: 'SYN (seq x)', ly: -14 },
            { from: 's1', to: 'c2', label: 'SYN-ACK (seq y, ack x+1)', ly: -20 },
            { from: 'c2', to: 's2', label: 'ACK (ack y+1)', ly: -14 },
            { from: 'c3', to: 's3', label: 'data…', ly: -8, dash: true },
          ],
        }),
        p('Costs __one round trip__ before data. Closing uses **FIN** / **ACK** from each side.'),
      ),
    ),
    row(
      sec(
        'Reliability in TCP',
        pairs(
          ['Sequence numbers', 'every byte is numbered → data put back __in order__'],
          ['ACKs', 'the receiver confirms what arrived'],
          ['Retransmission', 'no ACK in time → __send again__'],
          ['Checksum', 'detects corrupted segments'],
        ),
      ),
      sec(
        'Flow and Congestion Control',
        cards(
          { label: 'Flow control', sub: 'don’t drown the receiver', tone: 'blue', points: ['Receiver advertises a __window__ (rwnd): how much it can take', 'Sender never has more unacknowledged data than that'] },
          { label: 'Congestion control', sub: 'don’t drown the network', tone: 'orange', points: ['**Slow start**: the window doubles every round trip', '**Congestion avoidance**: then +1 per round trip', 'A loss → cut the window (AIMD)'] },
        ),
      ),
    ),
    row(
      sec(
        'TCP vs UDP',
        table(
          ['', 'TCP', 'UDP'],
          [
            ['Connection', 'yes (handshake)', 'no'],
            ['Reliable', '__yes__: ACKs, resends', 'no: lost is lost'],
            ['Ordered', 'yes', 'no'],
            ['Header', '20+ bytes', '8 bytes'],
            ['Speed', 'slower to start', 'fast, no setup'],
            ['Used by', 'HTTP/1.1 & 2, SSH, email, databases', 'DNS, video calls, games, __HTTP/3 (QUIC)__'],
          ],
        ),
      ),
      exam(
        'Port = 16-bit number picking the program; socket = IP + port.',
        'Well-known 0–1023; ephemeral 49152–65535 on the client side.',
        'Handshake: SYN → SYN-ACK → ACK (one round trip).',
        'Flow control = receiver’s window; congestion control = slow start + AIMD.',
        'TCP reliable & ordered; UDP fast, no guarantees (DNS, video, QUIC).',
      ),
      [1.2, 1],
    ),
    row(
      sec(
        'Who Is Listening?',
        code(
        `$ lsof -i :3000                  # macOS/Linux: who's on port 3000?
         $ netstat -ano | findstr :3000   # Windows
         $ ss -tlnp                       # Linux: listening TCP ports`,
        ),
      ),
      sec('Head-of-Line Blocking', box('Head-of-line blocking: in TCP one lost packet holds up everything behind it. QUIC (HTTP/3) keeps each stream separate, so one loss only stalls its own stream.')),
      [1.2, 1],
    ),
  ],
  quote: 'IP gets it there; TCP makes sure all of it gets there, in order.',
});
