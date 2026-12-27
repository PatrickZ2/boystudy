/* 位图素材表 + 序列帧循环播放
   所有帧在同一块画布上对齐（脚底基准），切帧不跳位。
   state -> { frames:[...], fps } ：idle 是 4 步真循环（A-B-A-C），
   其余为单帧姿态（由 game.js 在动作窗口内切换）。 */
window.GameSprites = (function () {
  var BASE = 'assets/char/';

  /* 单文件离线版会把图片内联成 data URI 塞进 window.__ASSETS；
     有表就查表，没有就按原相对路径加载（网页版走这条） */
  function assetUrl(p) {
    return (window.__ASSETS && window.__ASSETS[p]) ? window.__ASSETS[p] : p;
  }

  function cyc(a, b, c) { return [a, b, a, c]; }
  /* 只有两张待机帧的新伙伴：A-B 交替呼吸，4fps → 500ms 一个完整循环 */
  function cyc2(a, b) { return [a, b]; }

  var CHARS = {
    dino: {
      aspect: 1.057,
      states: {
        idle: { frames: cyc('dino_idle.webp', 'dino_idle2.webp', 'dino_idle3.webp'), fps: 5 },
        charge: { frames: ['dino_charge.webp'], fps: 6 },
        fire: { frames: ['dino_fire.webp'], fps: 12 },
        hit: { frames: ['dino_hit.webp'], fps: 6 }
      }
    },
    rabbit: {
      aspect: 0.856,
      states: {
        idle: { frames: cyc('rabbit_idle.webp', 'rabbit_idle2.webp', 'rabbit_idle3.webp'), fps: 5 },
        charge: { frames: ['rabbit_charge.webp'], fps: 6 },
        hit: { frames: ['rabbit_hit.webp'], fps: 6 }
      }
    },
    fox: {
      aspect: 1.052,
      states: {
        idle: { frames: cyc('fox_idle.webp', 'fox_idle2.webp', 'fox_idle3.webp'), fps: 5 },
        sweep: { frames: ['fox_sweep.webp'], fps: 6 },
        hit: { frames: ['fox_hit.webp'], fps: 6 }
      }
    },
    cat: {
      aspect: 0.772,
      states: {
        idle: { frames: cyc('cat_idle.webp', 'cat_idle2.webp', 'cat_idle3.webp'), fps: 5 },
        low: { frames: ['cat_low.webp'], fps: 5 },
        charge: { frames: ['cat_charge.webp'], fps: 10 }
      }
    },
    cheetah: {
      aspect: 1.032,
      states: {
        idle: { frames: cyc2('cheetah_idle.webp', 'cheetah_idle2.webp'), fps: 4 },
        attack: { frames: ['cheetah_attack.webp'], fps: 6 },
        hit: { frames: ['cheetah_hit.webp'], fps: 6 }
      }
    },
    tiger: {
      aspect: 1.011,
      states: {
        idle: { frames: cyc2('tiger_idle.webp', 'tiger_idle2.webp'), fps: 4 },
        attack: { frames: ['tiger_attack.webp'], fps: 6 },
        hit: { frames: ['tiger_hit.webp'], fps: 6 }
      }
    },
    lion: {
      aspect: 0.911,
      states: {
        idle: { frames: cyc2('lion_idle.webp', 'lion_idle2.webp'), fps: 4 },
        attack: { frames: ['lion_attack.webp'], fps: 6 },
        hit: { frames: ['lion_hit.webp'], fps: 6 }
      }
    },
    elephant: {
      aspect: 0.994,
      states: {
        idle: { frames: cyc2('elephant_idle.webp', 'elephant_idle2.webp'), fps: 4 },
        attack: { frames: ['elephant_attack.webp'], fps: 6 },
        hit: { frames: ['elephant_hit.webp'], fps: 6 }
      }
    }
  };

  function allFiles(name) {
    var out = [], st = CHARS[name].states, seen = {};
    for (var k in st) {
      st[k].frames.forEach(function (f) { if (!seen[f]) { seen[f] = 1; out.push(BASE + f); } });
    }
    return out;
  }

  function build(host, name) {
    var def = CHARS[name];
    if (!def) return;
    host.dataset.char = name;
    var html = '';
    allFiles(name).forEach(function (src) {
      html += '<img data-src="' + src + '" src="' + assetUrl(src) + '" alt="" draggable="false">';
    });
    host.innerHTML = html;
    host.dataset.state = '';
    set(host, 'idle');
  }

  function stopLoop(host) {
    if (host.__spTimer) { clearInterval(host.__spTimer); host.__spTimer = 0; }
  }

  function paint(host, src) {
    var imgs = host.getElementsByTagName('img');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].classList.toggle('on', imgs[i].getAttribute('data-src') === BASE + src);
    }
  }

  /* 切状态：单帧直接定格，多帧自动无限循环 */
  function set(host, state) {
    if (!host) return;
    var def = CHARS[host.dataset.char];
    if (!def || !def.states[state]) return;
    if (host.dataset.state === state) return;
    var st = def.states[state];
    stopLoop(host);
    host.dataset.state = state;
    paint(host, st.frames[0]);
    if (st.frames.length < 2) return;
    var i = 0, ms = Math.round(1000 / (st.fps || 6));
    host.__spTimer = setInterval(function () {
      i = (i + 1) % st.frames.length;
      paint(host, st.frames[i]);
    }, ms);
  }

  /* 播完一串帧后回到 idle（用于一次性动作），返回停止函数 */
  function play(host, state, opts) {
    opts = opts || {};
    set(host, state);
    var back = opts.back || 'idle';
    var t = setTimeout(function () { set(host, back); }, opts.ms || 800);
    return function () { clearTimeout(t); };
  }

  function preload() {
    var list = [];
    for (var name in CHARS) list = list.concat(allFiles(name));
    ['assets/bg/battle.webp', 'assets/bg/map.webp', 'assets/bg/story.webp',
      'assets/bg/map2.webp', 'assets/bg/battle2.webp',
      'assets/bg/map3.webp', 'assets/bg/map4.webp', 'assets/bg/map5.webp',
      'assets/bg/map6.webp', 'assets/bg/map7.webp', 'assets/bg/map8.webp',
      'assets/bg/map9.webp', 'assets/bg/map10.webp'].forEach(function (p) { list.push(p); });
    list.forEach(function (src) { var im = new Image(); im.src = assetUrl(src); });
  }

  return {
    CHARS: CHARS,
    build: build,
    set: set,
    play: play,
    preload: preload,
    aspect: function (name) { return CHARS[name].aspect; },
    has: function (name, state) { return !!(CHARS[name] && CHARS[name].states[state]); }
  };
})();
