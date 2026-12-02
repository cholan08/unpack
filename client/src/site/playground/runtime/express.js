/*
 * A teaching version of Express for the Playground, loaded into the sandboxed frame (../compile.ts).
 *
 * It follows Express 5 for what a learner meets first: app.get/post/put/patch/delete/all/use, route
 * params and query strings, middleware and next(), express.Router(), express.json() and
 * express.urlencoded(), error handlers with four arguments, async handlers whose errors reach next(),
 * and the real messages ("Cannot GET /x", "Cannot set headers after they are sent to the client").
 *
 * It is not Node: no files, no network, no npm packages, no real port. Requests come from the
 * Playground's request panel and the exercise checks, through window.__cmServer.request().
 */
(function () {
  'use strict';

  var STATUS = {
    200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified',
    400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict',
    422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable',
  };
  var METHODS = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];

  var escapeRe = function (s) { return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); };

  /** '/todos/:id' → a regular expression and its parameter names. `end` false: a prefix (for use()). */
  function compile(path, end) {
    if (path instanceof RegExp) return { re: path, keys: [] };
    var p = path === '/' ? '' : String(path).replace(/\/$/, '');
    var keys = [];
    var src = '';
    var last = 0;
    p.replace(/:(\w+)|\*(\w*)/g, function (m, key, splat, offset) {
      src += escapeRe(p.slice(last, offset));
      if (key) {
        keys.push(key);
        src += '([^/]+?)';
      } else {
        keys.push(splat || '0');
        src += '(.*)';
      }
      last = offset + m.length;
      return m;
    });
    src += escapeRe(p.slice(last));
    return { re: new RegExp('^' + src + (end ? '/?$' : '(?=/|$)'), 'i'), keys: keys };
  }

  function Router() {
    var stack = [];
    var router = function (req, res, next) { router.handle(req, res, next); };
    router.__isRouter = true;
    router.stack = stack;

    var route = function (method, path, fns) {
      var c = compile(path, true);
      fns.forEach(function (fn) {
        if (typeof fn !== 'function') throw new TypeError('app.' + (method || 'all').toLowerCase() + '(' + JSON.stringify(path) + ') needs a function as its handler');
        stack.push({ method: method, re: c.re, keys: c.keys, fn: fn, use: false });
      });
    };
    METHODS.concat(['all']).forEach(function (m) {
      router[m] = function (path) {
        var fns = Array.prototype.slice.call(arguments, 1).flat();
        if (m === 'get' && fns.length === 0 && typeof path === 'string') return router.settings ? router.settings[path] : undefined;
        route(m === 'all' ? null : m.toUpperCase(), path, fns);
        return router;
      };
    });
    router.del = router['delete'];
    router.use = function () {
      var args = Array.prototype.slice.call(arguments).flat();
      var path = typeof args[0] === 'string' || args[0] instanceof RegExp ? args.shift() : '/';
      var c = compile(path, false);
      args.forEach(function (fn) {
        if (typeof fn !== 'function') throw new TypeError('app.use() requires a middleware function');
        stack.push({ method: null, re: c.re, keys: c.keys, fn: fn, use: true });
      });
      return router;
    };
    router.route = function (path) {
      var r = {};
      METHODS.concat(['all']).forEach(function (m) {
        r[m] = function () {
          route(m === 'all' ? null : m.toUpperCase(), path, Array.prototype.slice.call(arguments).flat());
          return r;
        };
      });
      return r;
    };

    router.handle = function (req, res, done) {
      var i = 0;
      var next = function (err) {
        if (err === 'route' || err === 'router') err = undefined;
        if (res.headersSent && !err) return;
        var layer = stack[i++];
        if (!layer) return done(err);
        var m = layer.re.exec(req.path);
        if (!m) return next(err);
        if (layer.method && layer.method !== req.method && !(layer.method === 'GET' && req.method === 'HEAD')) return next(err);
        var params = {};
        layer.keys.forEach(function (k, j) {
          if (m[j + 1] !== undefined) params[k] = decodeURIComponent(m[j + 1]);
        });
        req.params = Object.assign({}, req.params, params);
        var fn = layer.fn;
        var errorHandler = fn.length === 4;
        if (err ? !errorHandler : errorHandler) return next(err);
        if (layer.use && fn.__isRouter) {
          var prefix = m[0];
          var savedPath = req.path;
          var savedBase = req.baseUrl;
          req.baseUrl = savedBase + prefix;
          req.path = savedPath.slice(prefix.length) || '/';
          return fn.handle(req, res, function (e) {
            req.path = savedPath;
            req.baseUrl = savedBase;
            next(e);
          });
        }
        try {
          var out = err ? fn(err, req, res, next) : fn(req, res, next);
          // Express 5: a rejected promise from an async handler goes to next(err)
          if (out && typeof out.then === 'function') out.then(null, function (e) { next(e || new Error('Rejected promise')); });
        } catch (e) {
          next(e);
        }
      };
      next();
    };
    return router;
  }

  function express() {
    var app = Router();
    app.settings = { env: 'development' };
    app.locals = {};
    app.set = function (k, v) {
      app.settings[k] = v;
      return app;
    };
    app.enable = function (k) { return app.set(k, true); };
    app.disable = function (k) { return app.set(k, false); };
    app.listen = function (port) {
      var cb = Array.prototype.slice.call(arguments, 1).filter(function (a) { return typeof a === 'function'; })[0];
      server.app = app;
      server.port = port || 3000;
      parent.postMessage({ __cm: window.__CM_RUN, type: 'listening', port: server.port }, '*');
      setTimeout(function () { if (cb) cb(); }, 0);
      return { close: function (f) { server.app = null; if (f) f(); }, address: function () { return { port: server.port }; } };
    };
    server.last = app;
    return app;
  }

  /* ---------------- body parsers ---------------- */
  var typeIs = function (req, type) { return String(req.headers['content-type'] || '').indexOf(type) !== -1; };
  express.json = function () {
    return function jsonParser(req, res, next) {
      if (req._bodyParsed || !typeIs(req, 'application/json')) return next();
      req._bodyParsed = true;
      if (!req.rawBody) {
        req.body = {};
        return next();
      }
      try {
        req.body = JSON.parse(req.rawBody);
        next();
      } catch (e) {
        var err = new SyntaxError(e.message);
        err.status = 400;
        err.type = 'entity.parse.failed';
        next(err);
      }
    };
  };
  express.urlencoded = function () {
    return function urlencodedParser(req, res, next) {
      if (req._bodyParsed || !typeIs(req, 'application/x-www-form-urlencoded')) return next();
      req._bodyParsed = true;
      req.body = Object.fromEntries(new URLSearchParams(req.rawBody || ''));
      next();
    };
  };
  express.text = function () {
    return function textParser(req, res, next) {
      if (req._bodyParsed || !typeIs(req, 'text/')) return next();
      req._bodyParsed = true;
      req.body = req.rawBody || '';
      next();
    };
  };
  express.static = function () {
    return function serveStatic(req, res, next) { next(); };
  };
  express.Router = Router;

  /* ---------------- one request ---------------- */
  function makeReq(o) {
    var url = o.path || '/';
    if (url[0] !== '/') url = '/' + url;
    var q = url.indexOf('?');
    var headers = {};
    Object.keys(o.headers || {}).forEach(function (k) { headers[k.toLowerCase()] = String(o.headers[k]); });
    var rawBody = o.body === undefined || o.body === null ? '' : typeof o.body === 'string' ? o.body : JSON.stringify(o.body);
    if (rawBody && !headers['content-type']) headers['content-type'] = typeof o.body === 'string' && !/^\s*[[{]/.test(o.body) ? 'text/plain' : 'application/json';
    var query = {};
    new URLSearchParams(q === -1 ? '' : url.slice(q + 1)).forEach(function (v, k) {
      query[k] = k in query ? [].concat(query[k], v) : v;
    });
    return {
      method: String(o.method || 'GET').toUpperCase(),
      url: url,
      originalUrl: url,
      path: decodeURI(q === -1 ? url : url.slice(0, q)) || '/',
      baseUrl: '',
      query: query,
      params: {},
      headers: headers,
      body: undefined, // Express 5: undefined until a body parser fills it
      rawBody: rawBody,
      ip: '127.0.0.1',
      hostname: 'localhost',
      protocol: 'http',
      secure: false,
      cookies: {},
      get: function (name) { return headers[String(name).toLowerCase()]; },
      header: function (name) { return headers[String(name).toLowerCase()]; },
      is: function (type) { return typeIs(this, type) ? type : false; },
    };
  }

  function makeRes(finish) {
    var res = { statusCode: 200, headers: {}, locals: {}, headersSent: false, finished: false };
    var sent = function () {
      if (res.headersSent) throw new Error('Cannot set headers after they are sent to the client');
    };
    res.status = function (code) {
      res.statusCode = Number(code);
      return res;
    };
    res.set = res.header = function (k, v) {
      sent();
      if (k && typeof k === 'object') Object.keys(k).forEach(function (h) { res.set(h, k[h]); });
      else res.headers[String(k).toLowerCase()] = String(v);
      return res;
    };
    res.get = function (k) { return res.headers[String(k).toLowerCase()]; };
    res.type = function (t) {
      var map = { json: 'application/json', html: 'text/html', text: 'text/plain', txt: 'text/plain' };
      return res.set('content-type', (map[t] || t) + (/^text|json/.test(map[t] || t) ? '; charset=utf-8' : ''));
    };
    res.cookie = function (name, value, opts) {
      var c = name + '=' + encodeURIComponent(typeof value === 'object' ? 'j:' + JSON.stringify(value) : value) + '; Path=/';
      if (opts && opts.httpOnly) c += '; HttpOnly';
      if (opts && opts.secure) c += '; Secure';
      if (opts && opts.sameSite) c += '; SameSite=' + opts.sameSite;
      if (opts && opts.maxAge) c += '; Max-Age=' + Math.floor(opts.maxAge / 1000);
      res.headers['set-cookie'] = res.headers['set-cookie'] ? res.headers['set-cookie'] + ', ' + c : c;
      return res;
    };
    res.clearCookie = function (name) { return res.cookie(name, '', { maxAge: 0 }); };
    res.end = function (body) {
      sent();
      res.headersSent = true;
      res.finished = true;
      finish({ status: res.statusCode, headers: res.headers, text: body === undefined ? '' : String(body) });
      return res;
    };
    res.send = function (body) {
      sent();
      if (body !== null && typeof body === 'object') return res.json(body);
      if (typeof body === 'number') {
        // Express 5 removed res.send(status): a number is sent as the body
        if (!res.get('content-type')) res.type('json');
        return res.end(String(body));
      }
      if (body !== undefined && !res.get('content-type')) res.type('html');
      return res.end(body === undefined ? '' : String(body));
    };
    res.json = function (obj) {
      sent();
      if (!res.get('content-type')) res.type('json');
      return res.end(JSON.stringify(obj === undefined ? null : obj));
    };
    res.sendStatus = function (code) {
      res.status(code);
      res.type('text');
      return res.end(STATUS[code] || String(code));
    };
    res.redirect = function (a, b) {
      var code = typeof a === 'number' ? a : 302;
      var url = typeof a === 'number' ? b : a;
      res.status(code).set('location', url);
      return res.type('text').end('Found. Redirecting to ' + url);
    };
    return res;
  }

  var server = {
    app: null,
    last: null,
    port: null,
    /** Handle one request: resolves { status, headers, text, json } or { timeout } or { error }. */
    request: function (o) {
      var app = server.app;
      if (!app) {
        return Promise.resolve({
          error: server.last
            ? 'Your app isn’t listening yet. Add app.listen(3000) at the end of server.js, then Run again.'
            : 'There is no app yet. Create one with const app = express().',
        });
      }
      return new Promise(function (resolve) {
        var settled = false;
        var timer;
        var finish = function (out) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (out.text && /json/.test(out.headers['content-type'] || '')) {
            try {
              out.json = JSON.parse(out.text);
            } catch (e) {
              /* not JSON after all */
            }
          }
          resolve(out);
        };
        var req = makeReq(o);
        var res = makeRes(finish);
        req.res = res;
        res.req = req;
        timer = setTimeout(function () {
          finish({ timeout: true, status: 0, headers: {}, text: '' });
        }, 3000);
        app.handle(req, res, function done(err) {
          if (err) {
            var status = err.status || err.statusCode || 500;
            // what Express prints for an error nobody handled (without the stack: its lines point into the frame)
            console.error(err && err.name ? err.name + ': ' + err.message : err);
            if (res.headersSent) return;
            res.status(status >= 400 && status < 600 ? status : 500).type('html');
            res.end(status >= 500 ? 'Internal Server Error' : String(err.message || STATUS[status]));
            return;
          }
          if (res.headersSent) return;
          res.status(404).type('html');
          res.end('Cannot ' + req.method + ' ' + req.path);
        });
      });
    },
  };

  window.__cmExpress = express;
  window.__cmServer = server;
})();
