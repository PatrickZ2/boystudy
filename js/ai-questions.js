/* 可选：从本机 DeepSeek 代理拉一批新题，混进内置题库
 * 默认关闭，不影响离线游玩；开启方式：
 *   1) 先跑 ai-proxy/server.js（key 放在代理里）
 *   2) 打开 index.html?ai=1  ← 或者控制台执行 AIQ.enable()
 * 拉到的题会缓存在 localStorage，断网时继续用缓存。 */
(function () {
  var KEY = 'xyd_ai_pool_v1';
  var ENDPOINT = 'http://127.0.0.1:8787';
  var pool = [];
  var on = false;

  function cfg() {
    try { return JSON.parse(localStorage.getItem('xyd_ai_cfg') || '{}') || {}; } catch (e) { return {}; }
  }
  function saveCfg(o) {
    try { localStorage.setItem('xyd_ai_cfg', JSON.stringify(Object.assign(cfg(), o))); } catch (e) {}
  }
  function readCache() {
    try { pool = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { pool = []; }
  }
  function writeCache() {
    try { localStorage.setItem(KEY, JSON.stringify(pool.slice(-90))); } catch (e) {}
  }

  /* 与 data.js 同结构：{c,q,o:[3],a,t} */
  function valid(q) {
    if (!q || typeof q.q !== 'string' || !q.q.trim()) return null;
    if (!Array.isArray(q.o) || q.o.length !== 3) return null;
    if (!(q.a === 0 || q.a === 1 || q.a === 2)) return null;
    if (D_CATS().indexOf(q.c) < 0) return null;
    var o = q.o.map(function (x) { return String(x).slice(0, 20); });
    if (!o[0] || !o[1] || !o[2]) return null;
    return { c: q.c, q: q.q.slice(0, 34), o: o, a: q.a, t: String(q.t || '').slice(0, 46) };
  }
  function D_CATS() {
    var d = window.GameData || {};
    return Object.keys(d.CATS || { '语文': 1, '数学': 1, '英语': 1, '科学': 1, '逻辑': 1 });
  }

  function fetchMore(count) {
    var base = (cfg().proxyUrl || ENDPOINT).replace(/\/$/, '');
    var avoid = pool.slice(-20).map(function (q) { return q.q; });
    return fetch(base + '/api/generate-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: count || 12, avoid: avoid }),
      signal: (typeof AbortController !== 'undefined') ? (function () {
        var c = new AbortController();
        setTimeout(function () { c.abort(); }, 20000);
        return c.signal;
      })() : undefined
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (res) {
      if (!res || !Array.isArray(res.questions)) return 0;
      var add = res.questions.map(valid).filter(Boolean);
      pool = pool.concat(add);
      writeCache();
      return add.length;
    }).catch(function () { return 0; });
  }

  readCache();

  window.AIQ = {
    enable: function (count) {
      on = true;
      saveCfg({ enabled: true });
      return fetchMore(count);
    },
    disable: function () { on = false; saveCfg({ enabled: false }); },
    ready: function () { return on && pool.length > 0; },
    count: function () { return pool.length; },
    list: function () { return pool; },
    refill: fetchMore,
    getProxyUrl: function () { return cfg().proxyUrl || ENDPOINT; },
    setProxyUrl: function (u) { saveCfg({ proxyUrl: u }); }
  };

  /* ?ai=1 直接开 */
  try {
    var wantAi = /[?&]ai=1/.test(location.search) || cfg().enabled;
    if (wantAi) {
      on = true;
      fetchMore(12);
    }
  } catch (e) {}
})();
