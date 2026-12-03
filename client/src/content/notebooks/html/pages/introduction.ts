import { box, code, definePage, exam, nums, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'What HTML Is',
        ul(
          '**HTML** = HyperText Markup Language: the __structure__ of every web page.',
          'It is a __markup__ language, not a programming language: no variables, no `if`, no loops. It __describes__ what each piece of content is.',
          'Plain text in a `.html` file; the browser reads it and draws the page.',
          'HTML = __what__ it is · CSS = how it __looks__ · JavaScript = what it __does__.',
        ),
        box('Without tags the browser collapses line breaks and spaces: untagged text becomes __one paragraph__.'),
      ),
      sec(
        'Elements, Tags & Attributes',
        code(`<a href="menu.html" class="nav">See the menu</a>`, 'One element'),
        pairs(
          ['Opening tag', '`<a …>` — starts the element'],
          ['Attributes', '`href="menu.html"` — extra details, in the opening tag, `name="value"`'],
          ['Content', '`See the menu` — text or more elements'],
          ['Closing tag', '`</a>` — note the `/`'],
        ),
        p('**Void elements** have no content and no closing tag: `<img>`, `<br>`, `<input>`, `<meta>`, `<link>`, `<hr>`.'),
        table(['Attribute', 'On', 'Means'], [['`href`', '`<a>`', 'link target'], ['`src`', '`<img>`, `<script>`', 'file to load'], ['`alt`', '`<img>`', 'text version'], ['`class`', 'any', 'group name (reusable)'], ['`id`', 'any', 'unique name on the page']], { small: true }),
      ),
    ),
    row(
      sec(
        'Page Skeleton',
        code(
          `<!DOCTYPE html>
           <html lang="en">
             <head>
               <meta charset="utf-8">
               <meta name="viewport" content="width=device-width, initial-scale=1">
               <title>Asha's Bakery</title>
             </head>
             <body>
               <h1>Asha's Bakery</h1>
             </body>
           </html>`,
          'index.html',
        ),
        pairs(
          ['`<!DOCTYPE html>`', 'use modern standards mode (not “quirks mode”)'],
          ['`<html lang="en">`', 'the root; `lang` helps screen readers & translation'],
          ['`<head>`', 'facts __about__ the page — not shown'],
          ['`<body>`', 'everything people __see__'],
        ),
        p('VS Code: type `!` then Tab in an empty `.html` file to get this skeleton.'),
      ),
      sec(
        'Nesting Makes a Tree',
        ul('Elements go inside elements; close the __inner__ one first.', 'The browser turns the nesting into a tree: the **DOM**.', 'Overlapping tags (`<p><b>…</p></b>`) are an error.'),
        sketch({
          w: 300,
          h: 170,
          nodes: [
            { id: 'html', x: 150, y: 20, w: 70, h: 28, text: 'html', tone: 'blue' },
            { id: 'head', x: 70, y: 80, w: 70, h: 28, text: 'head' },
            { id: 'body', x: 230, y: 80, w: 70, h: 28, text: 'body', tone: 'yellow' },
            { id: 'title', x: 70, y: 142, w: 70, h: 28, text: 'title' },
            { id: 'h1', x: 190, y: 142, w: 54, h: 28, text: 'h1' },
            { id: 'ul', x: 262, y: 142, w: 54, h: 28, text: 'ul' },
          ],
          edges: [
            { from: 'html', to: 'head', arrow: 'none' },
            { from: 'html', to: 'body', arrow: 'none' },
            { from: 'head', to: 'title', arrow: 'none' },
            { from: 'body', to: 'h1', arrow: 'none' },
            { from: 'body', to: 'ul', arrow: 'none' },
          ],
        }),
      ),
    ),
    row(
      sec(
        'How the Browser Reads It',
        nums(
          'Downloads the HTML file.',
          'Reads it __top to bottom__, building the DOM tree as it goes.',
          'Finds `<link>`, `<img>`, `<script>` → requests those files too.',
          'Applies CSS, works out the layout, paints pixels.',
          '**Repairs** broken HTML silently — so check the real tree in DevTools → Elements, or validator.w3.org.',
        ),
      ),
      exam(
        'HTML = structure; markup, not programming.',
        'Element = opening tag + content + closing tag; attributes go in the opening tag.',
        'Void elements: `img`, `br`, `input`, `meta`, `link` — no closing tag.',
        'Skeleton: doctype → html(lang) → head (charset, viewport, title) → body.',
        'Nesting builds the DOM tree; browsers repair mistakes silently.',
      ),
      [1, 1.1],
    ),
  ],
  quote: 'Structure first — looks and behaviour come later.',
});
