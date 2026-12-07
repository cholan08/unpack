/*
 * The Playground's bridge — the first script in every sandboxed frame (see ../compile.ts).
 *
 * It catches console output and errors and sends them to the page, keeps a heartbeat so a loop that
 * never stops throws instead of freezing the tab, gives modules to `require` / `import`, mounts a
 * React component, and runs an exercise's checks with small helpers (window.__cm).
 *
 * Plain browser JavaScript, loaded as text: nothing here is bundled or type-checked.
 */
(function () {
  'use strict';
  var RUN = window.__CM_RUN;
  var send = function (type, data) {
    var msg = { __cm: RUN, type: type };
    for (var k in data) msg[k] = data[k];
    try {
      parent.postMessage(msg, '*');
    } catch (e) {
      /* the page is gone */
    }
  };

  /* ---------------- printing values the way a console does ---------------- */
  function fmt(v, depth, seen) {
    depth = depth || 0;
    seen = seen || [];
    var t = typeof v;
    if (t === 'string') return depth ? JSON.stringify(v) : v;
    if (t === 'bigint') return String(v) + 'n';
    if (t === 'symbol') return v.toString();
    if (v === null || t !== 'object' && t !== 'function') return String(v);
    if (t === 'function') return v.toString().slice(0, 5) === 'class' ? '[class ' + (v.name || 'anonymous') + ']' : '[Function: ' + (v.name || 'anonymous') + ']';
    if (v instanceof Error) return (v.name || 'Error') + ': ' + v.message;
    if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
    if (v instanceof RegExp) return String(v);
    if (typeof Element !== 'undefined' && v instanceof Element) {
      return '<' + v.tagName.toLowerCase() + (v.id ? '#' + v.id : '') + (v.className && typeof v.className === 'string' ? '.' + v.className.trim().split(/\s+/).join('.') : '') + '>';
    }
    if (typeof Promise !== 'undefined' && v instanceof Promise) return 'Promise { … }';
    if (seen.indexOf(v) !== -1) return '[Circular]';
    if (depth > 3) return Array.isArray(v) ? '[Array]' : '[Object]';
    seen = seen.concat([v]);
    var inner = function (x) {
      return fmt(x, depth + 1, seen);
    };
    if (Array.isArray(v)) {
      if (!v.length) return '[]';
      var items = v.slice(0, 100).map(inner);
      if (v.length > 100) items.push('… ' + (v.length - 100) + ' more');
      return '[ ' + items.join(', ') + ' ]';
    }
    if (v instanceof Map) return 'Map(' + v.size + ') { ' + Array.from(v).slice(0, 50).map(function (e) { return inner(e[0]) + ' => ' + inner(e[1]); }).join(', ') + ' }';
    if (v instanceof Set) return 'Set(' + v.size + ') { ' + Array.from(v).slice(0, 50).map(inner).join(', ') + ' }';
    var keys = Object.keys(v);
    var name = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + ' ' : '';
    if (!keys.length) return name + '{}';
    return name + '{ ' + keys.slice(0, 50).map(function (k) {
      return (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + inner(v[k]);
    }).join(', ') + (keys.length > 50 ? ', …' : '') + ' }';
  }

  /** console.log('%s is %d', 'x', 1) — React's warnings use this. */
  function format(args) {
    args = Array.prototype.slice.call(args);
    if (typeof args[0] === 'string' && /%[sdifoOc]/.test(args[0])) {
      var first = args.shift();
      first = first.replace(/%([sdifoOc%])/g, function (m, c) {
        if (c === '%') return '%';
        if (!args.length) return m;
        var a = args.shift();
        if (c === 'c') return '';
        if (c === 'd' || c === 'i') return String(parseInt(a, 10));
        if (c === 'f') return String(parseFloat(a));
        return fmt(a, c === 's' ? 0 : 1);
      });
      args.unshift(first);
    }
    return args.map(function (a) { return fmt(a); }).join(' ');
  }

  /* ---------------- the console ---------------- */
  var logs = [];
  ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach(function (level) {
    console[level] = function () {
      var text = format(arguments);
      logs.push(text);
      send('console', { level: level === 'table' || level === 'debug' ? 'log' : level, text: text });
    };
  });
  console.clear = function () {
    logs.length = 0;
    send('clear', {});
  };

  window.addEventListener('error', function (e) {
    // a <script src> that failed to load (React offline) fires here with no message
    if (e.target && e.target !== window && e.target.tagName === 'SCRIPT') {
      send('error', { text: 'Could not load ' + e.target.src.split('/').pop() + ' — are you offline?' });
      return;
    }
    var err = e.error;
    send('error', { text: err && err.name ? err.name + ': ' + err.message : String(e.message), line: e.lineno, column: e.colno });
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    send('error', { text: 'Uncaught (in promise) ' + fmt(e.reason) });
  });

  /* ---------------- loop guard: busy for 2 s without a break → throw ---------------- */
  var tick = Date.now();
  (function beat() {
    tick = Date.now();
    setTimeout(beat, 50);
  })();
  window.__guard = function () {
    if (Date.now() - tick > 2000) {
      tick = Date.now();
      throw new RangeError('This loop ran for 2 seconds without stopping — is it an infinite loop?');
    }
  };

  /* ---------------- modules: require() and import ---------------- */
  var rendered = false;
  var mods = {
    react: function () { return window.React; },
    'react-dom': function () { return window.ReactDOM; },
    'react-dom/client': function () {
      return {
        createRoot: function (el, opts) {
          rendered = true;
          return window.ReactDOM.createRoot(el, opts);
        },
      };
    },
    express: function () { return window.__cmExpress; },
    cors: function () { return function () { return function (req, res, next) { next(); }; }; },
    crypto: function () {
      return { randomUUID: function () { return crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2); } };
    },
  };
  mods['node:crypto'] = mods.crypto;
  window.require = function (name) {
    if (mods[name]) {
      var m = mods[name]();
      if (m) return m;
    }
    var have = Object.keys(mods).filter(function (k) { return k.indexOf('node:') !== 0; });
    throw new Error("Cannot find module '" + name + "'. The Playground has: " + have.join(', ') + '.');
  };
  // window.module / window.exports are made just before the learner's code (compile.ts): made here,
  // React's browser build would see them and load itself into `exports` instead of window.React.

  /* ---------------- helpers for checks: __cm.text('h1') ---------------- */
  var $ = function (sel) { return document.querySelector(sel); };
  var must = function (sel) {
    var el = $(sel);
    if (!el) throw new Error('Nothing on the page matches ' + sel);
    return el;
  };
  var nativeValue = function (el, value) {
    var proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  };
  var wait = function (ms) {
    return new Promise(function (r) { setTimeout(r, ms || 0); });
  };
  window.__cm = {
    logs: logs,
    $: $,
    $$: function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); },
    text: function (sel) {
      var el = $(sel);
      return el ? el.textContent.trim() : '';
    },
    click: function (sel) {
      must(sel).click();
      return true;
    },
    /** Type into an input the way a person does: React sees it too.
     *  No el.focus(): this frame is sandboxed, and focusing without a click
     *  logs a focus-without-user-activation violation. The input event is enough. */
    type: function (sel, value) {
      var el = must(sel);
      nativeValue(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return wait(20);
    },
    style: function (sel, prop) {
      return getComputedStyle(must(sel))[prop];
    },
    wait: wait,
    /** Send a request to the Express app: { status, headers, text, json }. */
    request: function (method, path, body, headers) {
      return window.__cmServer ? window.__cmServer.request({ method: method, path: path, body: body, headers: headers }) : Promise.reject(new Error('No server in this runtime'));
    },
    ran: function () {
      send('ran', {});
    },
    mountReact: function () {
      if (rendered || !window.React || !window.ReactDOM) return;
      var exp = window.module.exports;
      var C = exp && (exp.default || (typeof exp === 'function' ? exp : null));
      if (typeof C !== 'function') {
        send('console', { level: 'warn', text: 'Nothing to show yet: export your component — export default function App() { … }' });
        return;
      }
      rendered = true;
      window.ReactDOM.createRoot(document.getElementById('root')).render(window.React.createElement(C));
    },
  };

  /* ---------------- messages from the page ---------------- */
  window.addEventListener('message', function (e) {
    if (e.source !== parent || !e.data || e.data.__cm !== RUN) return;
    var m = e.data;
    if (m.type === 'checks') runChecks(m.checks);
    if (m.type === 'request') {
      window.__cm.request(m.method, m.path, m.body, m.headers).then(
        function (r) { send('response', { id: m.id, response: r }); },
        function (err) { send('response', { id: m.id, response: { error: String(err && err.message || err) } }); }
      );
    }
  });

  function runChecks(checks) {
    var results = [];
    var i = 0;
    (function next() {
      if (i >= checks.length) return send('checks', { results: results });
      var c = checks[i++];
      var done = false;
      var finish = function (pass, message) {
        if (done) return;
        done = true;
        results.push({ label: c.label, pass: pass, message: message });
        next();
      };
      setTimeout(function () { finish(false, 'The check took longer than 3 seconds'); }, 3000);
      try {
        var p = new Function('return (async () => (' + c.run + '))()')();
        p.then(function (v) { finish(!!v); }, function (err) { finish(false, fmt(err)); });
      } catch (err) {
        finish(false, fmt(err));
      }
    })();
  }
})();
