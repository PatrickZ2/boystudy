/* 可选增强层：通过本机代理使用 DeepSeek 动态出题；未配置或离线时自动回退内置题库
 * 安全约定：API Key 只放在本机代理服务（127.0.0.1）的环境变量或 .env 中，绝不写入前端代码。
 * 代理约定：
 *   GET  {proxyUrl}/health                    -> { ok: true, provider: "deepseek" }
 *   POST {proxyUrl}/api/generate-questions    -> { questions: [ ...与 data.js 同结构... ] }
 */
(function () {
  var cfg = { proxyUrl: 'http://127.0.0.1:8787', timeout: 8000 };
  var cacheKey = 'xyd_ai_questions_v1';
  var ALLOWED_ICONS = ['dino','leaf','fireball','star','chest','wind','fence','door','rail','twobox',
    'sun','redbox','bluebox','grape','banana','apple','flower','cloud','tree','water','battery','card'];
  var ALLOWED_CATS = ['pinyin','shape','color','fruit','common'];

  function loadCfg() {
    try {
      var s = JSON.parse(localStorage.getItem('xyd_ai_cfg') || 'null');
      if (s && s.proxyUrl) cfg.proxyUrl = s.proxyUrl;
    } catch (e) {}
  }
  loadCfg();

  function cleanText(s, max) {
    if (typeof s !== 'string') return '';
    // 仅保留常见中英文、数字、拼音声调与基础标点，过滤不可见或控制字符
    var t = s.replace(/[\u0000-\u001f\u007f<>]/g, '').trim();
    return t.slice(0, max || 40);
  }

  function validateQuestion(q) {
    if (!q || typeof q !== 'object') return null;
    if (!Array.isArray(q.options) || q.options.length !== 3) return null;
    if (ALLOWED_CATS.indexOf(q.category) < 0) return null;
    var right = 0;
    var opts = q.options.map(function (o) {
      var ok = !!o.correct;
      if (ok) right++;
      return {
        text: cleanText(o.text, 24),
        icon: ALLOWED_ICONS.indexOf(o.icon) >= 0 ? o.icon : 'card',
        correct: ok
      };
    });
    if (right !== 1) return null;
    var prompt = cleanText(q.prompt, 46);
    if (!prompt) return null;
    return {
      id: 'ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      category: q.category,
      prompt: prompt,
      speech: cleanText(q.speech || prompt, 80),
      icon: ALLOWED_ICONS.indexOf(q.icon) >= 0 ? q.icon : 'card',
      options: opts,
      hint: cleanText(q.hint || '再听一遍喇叭，仔细想一想哦', 60),
      ai: true
    };
  }

  function post(path, body) {
    return fetch(cfg.proxyUrl.replace(/\/$/, '') + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
      signal: (typeof AbortController !== 'undefined') ? (function () {
        var c = new AbortController();
        setTimeout(function () { c.abort(); }, cfg.timeout);
        return c.signal;
      })() : undefined
    }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function cache(list) {
    try {
      var cur = getCached();
      var all = cur.concat(list).slice(-120);
      localStorage.setItem(cacheKey, JSON.stringify(all));
    } catch (e) {}
  }
  function getCached() {
    try { return JSON.parse(localStorage.getItem(cacheKey) || '[]') || []; } catch (e) { return []; }
  }

  window.AIBridge = {
    configure: function (opts) {
      if (opts && opts.proxyUrl) {
        cfg.proxyUrl = opts.proxyUrl;
        try { localStorage.setItem('xyd_ai_cfg', JSON.stringify({ proxyUrl: cfg.proxyUrl })); } catch (e) {}
      }
    },
    getProxyUrl: function () { return cfg.proxyUrl; },
    check: function () {
      return fetch(cfg.proxyUrl.replace(/\/$/, '') + '/health')
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    },
    fetchQuestions: function (count, context) {
      return post('/api/generate-questions', {
        count: count || 15,
        age: (context && context.age) || 5,
        weakCategories: (context && context.weakCategories) || [],
        avoidIds: (context && context.avoidIds) || [],
        childName: (context && context.childName) || '小朋友'
      }).then(function (res) {
        if (!res || !Array.isArray(res.questions)) return null;
        var list = res.questions.map(validateQuestion).filter(Boolean);
        if (!list.length) return null;
        cache(list);
        return list;
      });
    },
    getCached: getCached,
    clearCache: function () { try { localStorage.removeItem(cacheKey); } catch (e) {} }
  };
})();
