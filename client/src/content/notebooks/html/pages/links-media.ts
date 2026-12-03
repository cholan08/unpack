import { box, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Anchor Tags',
        code(`<a href="menu/breads.html">See the breads</a>`, 'A link'),
        table(
          ['`href`', 'Goes to'],
          [
            ['`https://maps.google.com`', 'another site (__absolute URL__)'],
            ['`about.html`', 'a page in the same folder'],
            ['`#hours`', 'the element with `id="hours"` on this page'],
            ['`mailto:asha@example.com`', 'a new email'],
            ['`tel:+919800000000`', 'a phone call'],
          ],
        ),
        ul('Link text must make sense __alone__: “See the breads”, not “click here”.', '`target="_blank"` opens a new tab — use sparingly.', 'Links __go somewhere__; buttons __do something__.'),
      ),
      sec(
        'Paths',
        sketch({
          w: 330,
          h: 160,
          nodes: [
            { id: 's', x: 165, y: 20, w: 70, h: 28, text: 'site/', tone: 'yellow' },
            { id: 'i', x: 50, y: 82, w: 90, h: 28, text: 'index.html', size: 12 },
            { id: 'im', x: 165, y: 82, w: 80, h: 28, text: 'images/', tone: 'yellow' },
            { id: 'm', x: 280, y: 82, w: 70, h: 28, text: 'menu/', tone: 'yellow' },
            { id: 'l', x: 165, y: 142, w: 80, h: 28, text: 'loaf.jpg', size: 12 },
            { id: 'b', x: 280, y: 142, w: 92, h: 28, text: 'breads.html', size: 12 },
          ],
          edges: [
            { from: 's', to: 'i', arrow: 'none' },
            { from: 's', to: 'im', arrow: 'none' },
            { from: 's', to: 'm', arrow: 'none' },
            { from: 'im', to: 'l', arrow: 'none' },
            { from: 'm', to: 'b', arrow: 'none' },
          ],
        }),
        pairs(['From `index.html`', '`images/loaf.jpg`'], ['From `menu/breads.html`', '`../images/loaf.jpg` (`..` = up one)'], ['From anywhere (on a server)', '`/images/loaf.jpg` (from the site’s top)']),
        box('Online, names are __case-sensitive__: `Loaf.JPG` ≠ `loaf.jpg`. Use lowercase, no spaces.'),
      ),
    ),
    row(
      sec(
        'img with alt Text',
        code(`<img src="images/loaf.jpg" alt="A round sourdough loaf, cut in half" width="800" height="600" loading="lazy">`, 'A complete image'),
        pairs(
          ['`src`', 'the file'],
          ['`alt`', 'what the image __says__ — read aloud, shown if it fails'],
          ['`width` / `height`', 'reserve space → no layout jump'],
          ['`loading="lazy"`', 'load only when scrolled near'],
        ),
        table(['Image', 'alt'], [['product photo', 'describe it'], ['logo that links home', '“Asha’s Bakery — home”'], ['decoration', '`alt=""` (skipped)']], { small: true }),
        p('Formats: __JPEG / WebP / AVIF__ for photos, __PNG__ for screenshots and transparency, __SVG__ for logos and icons.'),
      ),
      sec(
        'audio, video & iframe',
        code(
          `<video src="bake.mp4" controls width="640" poster="bake.jpg">
             <track kind="captions" src="bake.vtt" srclang="en">
           </video>
           <audio src="podcast.mp3" controls></audio>
           <iframe src="https://www.youtube.com/embed/…" title="How we bake" loading="lazy"></iframe>`,
          'Media',
        ),
        ul('`controls` shows the player’s buttons.', '`<track>` adds __captions__ — needed by deaf viewers and anyone on mute.', '`<iframe>` embeds another page (maps, videos); give it a `title`.'),
      ),
    ),
    row(
      sec(
        'Responsive Images (srcset)',
        code(
          `<img src="loaf-800.jpg"
                srcset="loaf-400.jpg 400w, loaf-800.jpg 800w, loaf-1600.jpg 1600w"
                sizes="(min-width: 800px) 50vw, 100vw"
                alt="A round sourdough loaf">`,
          'srcset + sizes',
        ),
        ul('`srcset` lists the same picture at several widths (`400w` = 400px wide).', '`sizes` says how wide it will be shown.', 'The browser picks the smallest file that looks sharp — phones download far less.'),
      ),
      exam(
        '`<a href>`: absolute URL, relative path, `#id`, `mailto:`, `tel:`.',
        'Relative paths start from the current page’s folder; `..` goes up; lowercase names.',
        'Every `img`: `src`, `alt`, `width`, `height`; decorative → `alt=""`.',
        '`video`/`audio` with `controls`; captions with `<track>`.',
        '`srcset` + `sizes` → the browser picks the right-sized file.',
      ),
      [1.2, 1],
    ),
  ],
  quote: 'Links connect the web; alt text makes images part of it for everyone.',
});
