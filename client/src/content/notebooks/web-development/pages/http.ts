import { box, cards, code, cols, definePage, exam, full, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    full(
      sec(
        'Request and Response',
        ul('HTTP is __plain text__ (HTTP/2 and /3 encode it in binary, but the parts are the same).', 'A message = a first line + **headers** + an empty line + an optional **body**.'),
        cols(
          [
            code(
              `POST /api/orders HTTP/1.1
               Host: shop.example.com
               Content-Type: application/json
               Authorization: Bearer eyJ…

               {"bread":"rye","qty":2}`,
              'Request',
              'blue',
            ),
          ],
          [
            code(
              `HTTP/1.1 201 Created
               Content-Type: application/json
               Location: /api/orders/87
               Cache-Control: no-store

               {"id":87,"status":"new"}`,
              'Response',
              'green',
            ),
          ],
        ),
        pairs(['Request line', '__method__ + __path__ + version'], ['Status line', 'version + __status code__ + reason'], ['Headers', '`Name: value` metadata'], ['Body', 'the data: JSON, HTML, a file…']),
      ),
    ),
    row(
      sec(
        'Methods',
        table(
          ['Method', 'Means', 'Safe?', 'Idempotent?'],
          [
            ['GET', 'read a resource', 'yes', 'yes'],
            ['POST', 'create / run an action', 'no', '__no__'],
            ['PUT', 'replace a resource completely', 'no', 'yes'],
            ['PATCH', 'change part of a resource', 'no', 'not always'],
            ['DELETE', 'remove a resource', 'no', 'yes'],
          ],
        ),
        p('**Safe** = doesn’t change anything. **Idempotent** = sending it twice has the same effect as once — so it’s safe to retry.'),
      ),
      sec(
        'Status Code Families',
        cards(
          { label: '2xx', sub: 'success', tone: 'green', points: ['200 OK', '201 Created', '204 No Content'] },
          { label: '3xx', sub: 'go elsewhere', tone: 'blue', points: ['301 Moved Permanently', '302 Found', '304 Not Modified (use your cache)'] },
          { label: '4xx', sub: 'the client’s mistake', tone: 'yellow', points: ['400 Bad Request', '401 Unauthorized (not logged in) · 403 Forbidden', '404 Not Found · 429 Too Many Requests'] },
          { label: '5xx', sub: 'the server’s fault', tone: 'pink', points: ['500 Internal Server Error', '502 Bad Gateway', '503 Unavailable · 504 Timeout'] },
        ),
        p('**1xx** = informational (rare to see). Remember: __4xx = fix the request, 5xx = fix the server__.'),
      ),
    ),
    row(
      sec(
        'Headers, Cookies and Caching',
        table(
          ['Header', 'Direction', 'Does'],
          [
            ['`Content-Type`', 'both', 'what the body is (`application/json`)'],
            ['`Authorization`', 'request', 'credentials, e.g. a token'],
            ['`Set-Cookie` / `Cookie`', 'response / request', 'server stores, browser sends back'],
            ['`Cache-Control`', 'response', 'may it be cached, for how long'],
            ['`ETag` / `If-None-Match`', 'response / request', '“has it changed?” → 304'],
            ['`Location`', 'response', 'where the new / moved thing is'],
          ],
        ),
        ul('Cookie flags: **HttpOnly** (JavaScript can’t read it), **Secure** (HTTPS only), **SameSite** (limits cross-site sending).', '`Cache-Control: max-age=31536000, immutable` for hashed files; `no-store` for private data.'),
      ),
      exam(
        'Message = start line + headers + blank line + body.',
        'GET reads; POST creates; PUT replaces; PATCH edits; DELETE removes.',
        'Safe = no change; idempotent = repeating is harmless (POST is neither).',
        '2xx ok · 3xx elsewhere · 4xx client’s fault · 5xx server’s fault.',
        'Cookies: HttpOnly, Secure, SameSite. Caching: Cache-Control, ETag → 304.',
      ),
      [1.25, 1],
    ),
    row(
      sec('Try It', code(`$ curl -i https://example.com          # status + headers + body\n$ curl -I https://example.com          # headers only\n$ curl -X POST -H "Content-Type: application/json" \\\n       -d '{"qty":2}' https://httpbin.org/post`, 'curl')),
      sec('In DevTools', box('Network tab → click any request → **Headers** (request + response), **Response** (the body), **Timing** (where the time went).')),
      [1.3, 1],
    ),
  ],
  quote: 'Every API is just HTTP with good manners.',
});
