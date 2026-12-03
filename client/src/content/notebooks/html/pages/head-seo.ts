import { box, code, definePage, exam, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'title & meta description',
        code(
          `<title>Sourdough – Asha's Bakery</title>
           <meta name="description"
                 content="Fresh sourdough every morning in Pune. Pre-order for Saturday.">`,
          'In the <head>',
        ),
        ul(
          '`<title>` = the browser tab, bookmarks, and usually the __headline__ of a search result.',
          'Unique per page, most specific part first: “Sourdough – Asha’s Bakery”.',
          '`description` = often the __snippet__ under the headline. A sentence people want to click — not a keyword list.',
          '`<meta name="keywords">` is __ignored__ by Google.',
        ),
      ),
      sec(
        'The Viewport Meta Tag',
        code(`<meta name="viewport" content="width=device-width, initial-scale=1">`, 'Every page'),
        ul(
          'Without it, phones pretend the screen is ~__980px__ wide and shrink the page to fit → tiny, unreadable.',
          'With it, the page is drawn at the phone’s __real width__, so responsive CSS works.',
          'Don’t add `user-scalable=no` or `maximum-scale=1`: people need to zoom.',
        ),
        box('First two lines of every `<head>`: `<meta charset="utf-8">` and the viewport line.'),
      ),
    ),
    row(
      sec(
        'Open Graph Tags',
        code(
          `<meta property="og:title" content="Asha's Bakery">
           <meta property="og:description" content="Pre-order fresh bread for Saturday.">
           <meta property="og:image" content="https://asha-bakery.com/share.jpg">
           <meta property="og:url" content="https://asha-bakery.com/">`,
          'Share previews',
        ),
        ul(
          'Chat and social apps (WhatsApp, Slack, LinkedIn…) read these to build the __link preview card__.',
          '`og:image` must be a __full `https://` URL__ — the app fetches it from its own servers. About 1200 × 630px.',
          'Apps __cache__ previews, so changes can take a while to show.',
        ),
      ),
      sec(
        'Linking CSS & JavaScript',
        code(
          `<link rel="stylesheet" href="/style.css">
           <link rel="icon" href="/favicon.svg" type="image/svg+xml">
           <script src="/app.js" defer></script>
           <script type="module" src="/main.js"></script>`,
          'Files the page needs',
        ),
        table(
          ['Script tag', 'Downloads', 'Runs'],
          [
            ['`<script>`', 'pauses the HTML', 'immediately'],
            ['`defer`', 'in parallel', 'after parsing, in order'],
            ['`async`', 'in parallel', 'when ready, any order'],
            ['`type="module"`', 'in parallel', 'like `defer`'],
          ],
          { small: true },
        ),
        p('CSS in the head is __render-blocking__ on purpose: no flash of unstyled content.'),
      ),
    ),
    row(
      sec(
        'SEO Basics',
        pairs(
          ['Content', 'answers what people actually search for'],
          ['Structure', 'unique title, one `h1`, headings in order'],
          ['Links', 'descriptive link text; pages link to each other'],
          ['Images', 'alt text; real text, not text inside images'],
          ['Speed', 'small images, `defer` scripts, caching'],
          ['Mobile', 'the viewport line + responsive layout'],
          ['Crawlable', '`robots.txt`, a `sitemap.xml` for bigger sites'],
        ),
        box('Accessible, semantic HTML and good SEO are mostly the __same work__.'),
      ),
      exam(
        'Head = about the page: charset, viewport, title, description, links, scripts.',
        'Viewport line or phones shrink the page (~980px wide).',
        'Title = tab + search headline; description = search snippet.',
        '`og:` tags = share cards; `og:image` needs a full https URL.',
        'Scripts: `defer` or `type="module"`; meta keywords do nothing.',
      ),
      [1.1, 1],
    ),
  ],
  quote: 'The head talks to machines so the body can talk to people.',
});
