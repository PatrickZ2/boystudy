/* DeepSeek 本地代理：key 只留在本机环境变量里，前端永远看不到
 * 用法：
 *   1) 装 Node 18+（有 node 就行，无需 npm install，零依赖）
 *   2) set DEEPSEEK_API_KEY=sk-xxxx   （PowerShell: $env:DEEPSEEK_API_KEY="sk-xxxx"）
 *   3) node ai-proxy/server.js        →  http://127.0.0.1:8787/health
 *   4) 游戏地址后加 ?ai=1 打开，或在控制台执行 AIQ.enable()
 *
 * 接口：
 *   GET  /health                  -> { ok, provider, model }
 *   POST /api/generate-questions  -> { questions: [ {c,q,o:[3],a:0,t} ] }  与 js/data.js 同结构
 */
const http = require('http');
const PORT = process.env.PORT || 8787;
const KEY = process.env.DEEPSEEK_API_KEY || '';
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const API = 'https://api.deepseek.com/chat/completions';

const CATS = { '语文': 1, '数学': 1, '英语': 1, '科学': 1, '逻辑': 1 };

const SYS = [
  '你是小学一年级出题老师，给 9 岁孩子出题：知识点必须是一年级的（20 以内加减、拼音笔画量词、简单反义词、字母/颜色/数字英语、常见动植物与天气常识、最基础图形规律），但表述要自然，不要用叠字、不要哄小孩的语气。',
  '只输出 JSON，不要解释。格式：{"questions":[{"c":"数学","q":"题干","o":["选项1","选项2","选项3"],"a":0,"t":"一句解析"}]}',
  '要求：c 只能是 语文/数学/英语/科学/逻辑；o 恰好 3 个、互不重复；a 是正确项下标（0/1/2），请在不同题目之间打散；q 不超过 30 字；t 不超过 40 字。'
].join('\n');

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function clean(s, n) {
  if (typeof s !== 'string') return '';
  return s.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n || 40);
}

/* 严格校验：结构不对、选项重复、正确答案不唯一的，一律丢掉 */
function validate(q) {
  if (!q || !CATS[q.c]) return null;
  if (!Array.isArray(q.o) || q.o.length !== 3) return null;
  const opts = q.o.map(x => clean(x, 18)).filter(Boolean);
  if (opts.length !== 3 || new Set(opts).size !== 3) return null;
  const prompt = clean(q.q, 32);
  if (!prompt) return null;
  const a = Number(q.a);
  if (!(a === 0 || a === 1 || a === 2)) return null;
  return { c: q.c, q: prompt, o: opts, a, t: clean(q.t, 44) };
}

async function generate(body) {
  const count = Math.min(20, Math.max(3, Number(body.count) || 12));
  const weak = Array.isArray(body.weakCategories) ? body.weakCategories.filter(c => CATS[c]) : [];
  const user = [
    `出 ${count} 道一年级难度的单选题。`,
    weak.length ? `其中 ${weak.join('、')} 多出一些（孩子这几类错得多）。` : '',
    Array.isArray(body.avoid) && body.avoid.length ? `避开这些已出过的题干：${body.avoid.slice(0, 20).join(' / ')}` : ''
  ].filter(Boolean).join('\n');

  const r = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.9,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: SYS }, { role: 'user', content: user }]
    })
  });
  if (!r.ok) throw new Error('deepseek ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const data = await r.json();
  const raw = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  const parsed = JSON.parse(raw || '{}');
  const list = (parsed.questions || []).map(validate).filter(Boolean);
  return list.slice(0, count);
}

http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.url.startsWith('/health')) {
    return send(res, 200, { ok: !!KEY, provider: 'deepseek', model: MODEL, keyConfigured: !!KEY });
  }
  if (req.method === 'POST' && req.url.startsWith('/api/generate-questions')) {
    if (!KEY) return send(res, 503, { error: 'DEEPSEEK_API_KEY 未设置' });
    let buf = '';
    req.on('data', c => { buf += c; if (buf.length > 1e6) req.destroy(); });
    req.on('end', async () => {
      try {
        const body = buf ? JSON.parse(buf) : {};
        const questions = await generate(body);
        send(res, 200, { questions });
      } catch (e) {
        send(res, 502, { error: String(e && e.message || e) });
      }
    });
    return;
  }
  send(res, 404, { error: 'not found' });
}).listen(PORT, '127.0.0.1', () => {
  console.log('AI 代理已启动: http://127.0.0.1:' + PORT + (KEY ? '' : '（还没设置 DEEPSEEK_API_KEY）'));
});
