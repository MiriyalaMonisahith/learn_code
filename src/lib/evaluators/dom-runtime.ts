import type { FileMap } from "@/types/curriculum";

/**
 * Zero-dependency React-compatible runtime injected into DOM sandboxes
 * (both browser iframe and Node jsdom) so learners can write real JSX/TSX
 * components offline with zero CDN flakiness.
 */
export const LAB_REACT_SOURCE = `
(function(globalScope) {
  var rootComponent = null;
  var rootContainer = null;
  var hookStates = [];
  var hookEffects = [];
  var hookIndex = 0;
  var pendingRender = false;
  var rendering = false;

  function Fragment(props) {
    return props && props.children ? props.children : null;
  }

  function createElement(type, props) {
    var children = [];
    for (var i = 2; i < arguments.length; i++) {
      children.push(arguments[i]);
    }
    var finalProps = Object.assign({}, props || {});
    if (children.length === 1) {
      finalProps.children = children[0];
    } else if (children.length > 1) {
      finalProps.children = children;
    }
    return { $$typeof: 'lab.element', type: type, props: finalProps };
  }

  function normalizeChildren(children) {
    var out = [];
    function walk(item) {
      if (item === null || item === undefined || item === false || item === true) return;
      if (Array.isArray(item)) {
        for (var i = 0; i < item.length; i++) walk(item[i]);
      } else {
        out.push(item);
      }
    }
    walk(children);
    return out;
  }

  function renderNode(vnode, doc) {
    if (vnode === null || vnode === undefined || vnode === false || vnode === true) {
      return doc.createTextNode('');
    }
    if (typeof vnode === 'string' || typeof vnode === 'number') {
      return doc.createTextNode(String(vnode));
    }
    if (Array.isArray(vnode)) {
      var frag = doc.createDocumentFragment();
      var list = normalizeChildren(vnode);
      for (var i = 0; i < list.length; i++) {
        frag.appendChild(renderNode(list[i], doc));
      }
      return frag;
    }
    if (typeof vnode.type === 'function') {
      if (vnode.type === Fragment) {
        return renderNode(vnode.props ? vnode.props.children : null, doc);
      }
      return renderNode(vnode.type(vnode.props || {}), doc);
    }

    var el = doc.createElement(vnode.type);
    var props = vnode.props || {};
    var keys = Object.keys(props);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      var val = props[key];
      if (key === 'children' || key === 'key' || key === 'ref') continue;
      if (key === 'className') {
        el.setAttribute('class', String(val || ''));
      } else if (key === 'htmlFor') {
        el.setAttribute('for', String(val || ''));
      } else if (key === 'style' && val && typeof val === 'object') {
        var sKeys = Object.keys(val);
        for (var s = 0; s < sKeys.length; s++) {
          el.style[sKeys[s]] = val[sKeys[s]];
        }
      } else if (key.indexOf('on') === 0 && typeof val === 'function') {
        var evName = key.slice(2).toLowerCase();
        if (evName === 'change' && (vnode.type === 'input' || vnode.type === 'textarea')) {
          el.addEventListener('input', val);
          el.addEventListener('change', val);
        } else {
          el.addEventListener(evName, val);
        }
      } else if (typeof val === 'boolean') {
        if (val) el.setAttribute(key, '');
        if (key in el) el[key] = val;
      } else if (val !== undefined && val !== null) {
        if (key === 'value' && 'value' in el) {
          el.value = String(val);
        }
        el.setAttribute(key, String(val));
      }
    }

    var kids = normalizeChildren(props.children);
    for (var c = 0; c < kids.length; c++) {
      el.appendChild(renderNode(kids[c], doc));
    }
    return el;
  }

  function flushRender() {
    if (!rootComponent || !rootContainer || rendering) return;
    rendering = true;
    var doc = rootContainer.ownerDocument;
    var active = doc.activeElement;
    var focusInfo = null;
    if (active && rootContainer.contains(active) && active.tagName) {
      focusInfo = {
        id: active.id || null,
        tag: active.tagName,
        name: active.getAttribute ? active.getAttribute('name') : null,
        selStart: typeof active.selectionStart === 'number' ? active.selectionStart : null,
        selEnd: typeof active.selectionEnd === 'number' ? active.selectionEnd : null
      };
    }

    hookIndex = 0;
    try {
      var tree = typeof rootComponent === 'function'
        ? createElement(rootComponent, {})
        : rootComponent;
      var domNode = renderNode(tree, doc);
      rootContainer.innerHTML = '';
      rootContainer.appendChild(domNode);
    } finally {
      rendering = false;
    }

    if (focusInfo) {
      var target = focusInfo.id
        ? doc.getElementById(focusInfo.id)
        : (focusInfo.name ? rootContainer.querySelector(focusInfo.tag.toLowerCase() + '[name="' + focusInfo.name + '"]') : rootContainer.querySelector(focusInfo.tag.toLowerCase()));
      if (target && typeof target.focus === 'function') {
        target.focus();
        if (focusInfo.selStart !== null && typeof target.setSelectionRange === 'function') {
          try { target.setSelectionRange(focusInfo.selStart, focusInfo.selEnd); } catch (e) {}
        }
      }
    }

    for (var i = 0; i < hookEffects.length; i++) {
      var eff = hookEffects[i];
      if (eff && eff.shouldRun) {
        eff.shouldRun = false;
        if (typeof eff.cleanup === 'function') {
          try { eff.cleanup(); } catch (e) {}
        }
        var res = eff.fn();
        eff.cleanup = typeof res === 'function' ? res : null;
      }
    }
  }

  function scheduleRender() {
    if (pendingRender) return;
    pendingRender = true;
    Promise.resolve().then(function() {
      pendingRender = false;
      flushRender();
    });
  }

  function useState(initial) {
    var idx = hookIndex++;
    if (!(idx in hookStates)) {
      hookStates[idx] = typeof initial === 'function' ? initial() : initial;
    }
    var setState = function(next) {
      var prev = hookStates[idx];
      var val = typeof next === 'function' ? next(prev) : next;
      if (!Object.is(prev, val)) {
        hookStates[idx] = val;
        flushRender();
      }
    };
    return [hookStates[idx], setState];
  }

  function useEffect(fn, deps) {
    var idx = hookIndex++;
    var prev = hookEffects[idx];
    var changed = true;
    if (prev && Array.isArray(deps) && Array.isArray(prev.deps)) {
      changed = deps.length !== prev.deps.length || deps.some(function(d, i) { return !Object.is(d, prev.deps[i]); });
    }
    hookEffects[idx] = {
      fn: fn,
      deps: deps,
      cleanup: prev ? prev.cleanup : null,
      shouldRun: !prev || deps === undefined || changed
    };
  }

  function render(elementOrComp, container) {
    hookStates = [];
    hookEffects = [];
    hookIndex = 0;
    rootComponent = typeof elementOrComp === 'function' ? elementOrComp : function() { return elementOrComp; };
    rootContainer = container;
    flushRender();
  }

  function createRoot(container) {
    return {
      render: function(el) {
        render(el, container);
      }
    };
  }

  var LabReact = {
    createElement: createElement,
    Fragment: Fragment,
    useState: useState,
    useEffect: useEffect,
    render: render,
    createRoot: createRoot
  };
  LabReact.default = LabReact;

  globalScope.React = LabReact;
  globalScope.LabReact = LabReact;
  globalScope.useState = useState;
  globalScope.useEffect = useEffect;
  globalScope.createRoot = createRoot;
  globalScope.__labRequire = function(id) {
    if (id === 'react') return LabReact;
    if (id === 'react-dom' || id === 'react-dom/client') return LabReact;
    throw new Error("Module '" + id + "' is not available in browser sandbox");
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;

export function buildBrowserDomContextScript(): string {
  return `
  (function() {
    var mockRoutes = {};
    var originalFetch = window.fetch ? window.fetch.bind(window) : null;

    window.fetch = function(url, options) {
      var u = String(url);
      if (u in mockRoutes) {
        var r = mockRoutes[u];
        var delay = r.delayMs || 0;
        return new Promise(function(resolve) {
          setTimeout(function() {
            var status = r.status || 200;
            var ok = r.ok !== undefined ? r.ok : (status >= 200 && status < 300);
            resolve({
              ok: ok,
              status: status,
              statusText: ok ? 'OK' : 'Error',
              json: function() { return Promise.resolve(r.body); },
              text: function() { return Promise.resolve(typeof r.body === 'string' ? r.body : JSON.stringify(r.body)); }
            });
          }, delay);
        });
      }
      if (originalFetch) return originalFetch(url, options);
      return Promise.reject(new Error('No mock route for ' + u));
    };

    window.__createDomTestContext = function(requestViewportChange) {
      return {
        document: document,
        window: window,
        query: function(sel) { return document.querySelector(sel); },
        queryAll: function(sel) { return Array.from(document.querySelectorAll(sel)); },
        text: function(sel) {
          var el = document.querySelector(sel);
          return el ? (el.textContent || '').trim() : '';
        },
        exists: function(sel) { return document.querySelector(sel) !== null; },
        count: function(sel) { return document.querySelectorAll(sel).length; },
        style: function(sel, prop) {
          var el = document.querySelector(sel);
          if (!el) return '';
          var cs = window.getComputedStyle(el);
          var kebab = prop.replace(/[A-Z]/g, function(m) { return '-' + m.toLowerCase(); });
          return cs.getPropertyValue(kebab) || cs[prop] || '';
        },
        setViewport: function(w, h) {
          if (typeof requestViewportChange === 'function') {
            requestViewportChange(w, h || 700);
          }
        },
        type: function(sel, value) {
          var el = document.querySelector(sel);
          if (!el) throw new Error('Element not found: ' + sel);
          el.value = value;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        },
        select: function(sel, value) {
          var el = document.querySelector(sel);
          if (!el) throw new Error('Select not found: ' + sel);
          el.value = value;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        },
        click: function(sel) {
          var el = document.querySelector(sel);
          if (!el) throw new Error('Element not found: ' + sel);
          el.click();
        },
        submit: function(sel) {
          var el = document.querySelector(sel);
          if (!el) throw new Error('Form not found: ' + sel);
          el.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        },
        wait: function(ms) {
          return new Promise(function(resolve) { setTimeout(resolve, ms); });
        },
        localStorage: window.localStorage,
        setFetchRoutes: function(routes) {
          mockRoutes = routes || {};
        },
        expect: function(passed, expected, actual) {
          return { passed: Boolean(passed), expected: String(expected), actual: String(actual) };
        }
      };
    };
  })();
  `;
}

export function buildPreviewHtml(
  files: FileMap,
  options: {
    transpiledJs?: string;
    runTests?: Array<{ id: string; label: string; fnSource: string }>;
    fullstackBridgeId?: string;
    mockFetchRoutes?: Record<string, { status?: number; ok?: boolean; body: unknown }>;
  } = {}
): string {
  const html = files["index.html"] ?? "<div id='app'></div>";
  const css = files["styles.css"] ?? "";
  const jsCode = options.transpiledJs ?? files["app.js"] ?? "";

  const isFullHtml = /<!doctype|<html/i.test(html);
  const baseBody = isFullHtml
    ? html
    : `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body>${html}</body></html>`;

  const bridgeScript = options.fullstackBridgeId
    ? `
    <script>
      (function() {
        var origFetch = window.fetch.bind(window);
        window.fetch = function(url, init) {
          var u = String(url);
          if (u.indexOf('/api/') === 0) {
            var reqId = 'fs_' + Math.random().toString(36).slice(2);
            return new Promise(function(resolve, reject) {
              function onMsg(ev) {
                if (ev.data && ev.data.type === 'fullstack-fetch-response' && ev.data.reqId === reqId) {
                  window.removeEventListener('message', onMsg);
                  if (ev.data.error) {
                    reject(new Error(ev.data.error));
                  } else {
                    var status = ev.data.status || 200;
                    var ok = status >= 200 && status < 300;
                    resolve({
                      ok: ok,
                      status: status,
                      json: function() { return Promise.resolve(ev.data.body); },
                      text: function() { return Promise.resolve(JSON.stringify(ev.data.body)); }
                    });
                  }
                }
              }
              window.addEventListener('message', onMsg);
              window.parent.postMessage({
                type: 'fullstack-fetch',
                bridgeId: ${JSON.stringify(options.fullstackBridgeId)},
                reqId: reqId,
                url: u,
                method: (init && init.method) || 'GET',
                headers: (init && init.headers) || {},
                body: init && init.body ? (typeof init.body === 'string' ? JSON.parse(init.body) : init.body) : undefined
              }, '*');
            });
          }
          return origFetch(url, init);
        };
      })();
    </script>`
    : "";

  const consoleCaptureScript = `
    <script>
      (function() {
        var _logs = [];
        function fmt(a) {
          if (typeof a === 'string') return a;
          try { return JSON.stringify(a); } catch (e) { return String(a); }
        }
        ['log', 'warn', 'error'].forEach(function(lvl) {
          var orig = console[lvl];
          console[lvl] = function() {
            var msg = Array.prototype.slice.call(arguments).map(fmt).join(' ');
            _logs.push({ level: lvl, message: msg });
            try {
              window.parent.postMessage({ type: 'sandbox-console', level: lvl, message: msg }, '*');
            } catch (e) {}
            if (orig) orig.apply(console, arguments);
          };
        });
        window.__sandboxLogs = _logs;
        window.addEventListener('error', function(ev) {
          var msg = ev.message || 'Runtime error';
          _logs.push({ level: 'error', message: msg });
          try {
            window.parent.postMessage({ type: 'sandbox-console', level: 'error', message: msg }, '*');
          } catch (e) {}
        });
      })();
    </script>
  `;

  const moduleShimScript = `
    <script>
      var module = { exports: {} };
      var exports = module.exports;
      function require(id) {
        return window.__labRequire ? window.__labRequire(id) : {};
      }
    </script>
  `;

  const testHarnessScript = options.runTests
    ? `
    <script>
      window.addEventListener('message', function(ev) {
        if (!ev.data || ev.data.type !== 'run-dom-tests') return;
        var runId = ev.data.runId;
        var viewportAck = null;
        var ctx = window.__createDomTestContext(function(w, h) {
          window.parent.postMessage({ type: 'set-test-viewport', runId: runId, width: w, height: h }, '*');
        });
        var origSetViewport = ctx.setViewport;
        ctx.setViewport = function(w, h) {
          origSetViewport(w, h);
        };
        var tests = [
          ${options.runTests
            .map(
              (t) =>
                `{ id: ${JSON.stringify(t.id)}, label: ${JSON.stringify(t.label)}, fn: (${t.fnSource}) }`
            )
            .join(",\n")}
        ];
        (async function() {
          var results = [];
          for (var i = 0; i < tests.length; i++) {
            var t = tests[i];
            try {
              var res = await t.fn(ctx);
              results.push({
                id: t.id,
                label: t.label,
                passed: Boolean(res && res.passed),
                expected: res ? String(res.expected) : '',
                actual: res ? String(res.actual) : ''
              });
            } catch (err) {
              results.push({
                id: t.id,
                label: t.label,
                passed: false,
                expected: 'Test passes without error',
                actual: err && err.message ? err.message : String(err),
                error: err && err.message ? err.message : String(err)
              });
            }
          }
          window.parent.postMessage({
            type: 'dom-test-results',
            runId: runId,
            assertions: results,
            logs: window.__sandboxLogs || []
          }, '*');
        })();
      });
    </script>`
    : "";

  const injectedHead = `
    <style>${css}</style>
    ${consoleCaptureScript}
    <script>${LAB_REACT_SOURCE}</script>
    <script>${buildBrowserDomContextScript()}</script>
    ${bridgeScript}
    ${moduleShimScript}
  `;

  const safeJs = jsCode.replace(/<\/script>/gi, "<\\/script>");
  const injectedBodyEnd = `
    <script>
      try {
        ${safeJs}
      } catch (err) {
        console.error(err && err.message ? err.message : String(err));
      }
    </script>
    ${testHarnessScript}
  `;

  let doc = baseBody;
  if (/<\/head>/i.test(doc)) {
    doc = doc.replace(/<\/head>/i, `${injectedHead}</head>`);
  } else {
    doc = `${injectedHead}${doc}`;
  }

  if (/<\/body>/i.test(doc)) {
    doc = doc.replace(/<\/body>/i, `${injectedBodyEnd}</body>`);
  } else {
    doc = `${doc}${injectedBodyEnd}`;
  }

  return doc;
}
