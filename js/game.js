/* 主逻辑：地图探索 / 回合战斗 / 剧情 / 题库 / 统计存档 */
(function () {
  'use strict';

  var D = GameData, A = GameAudio, ART = GameArt, SP = GameSprites;
  function $(id) { return document.getElementById(id); }
  var SAVE_KEY = 'xyd_save_v2';

  /* 动作节奏（毫秒）：改这里就能调手感 */
  var T = {
    wind: 150,      // 前摇
    fire: 210,      // 出手
    impact: 330,    // 命中
    recover: 780,   // 收招
    enemyWind: 160,
    enemyImpact: 330,
    enemyRecover: 720,
    hitstop: 90,    // 命中顿帧
    stepPx: 5.0     // 每帧步幅
  };

  var S = {
    scene: 'map', panel: 'explore',
    chapterIdx: 0,
    player: { lv: 1, hp: 90, maxHp: 90, energy: 12, exp: 0, expToNext: 60 },
    inventory: { battery: 1, chargeBox: 0, badges: 0 },
    defeated: [], openedChests: [], charged: false,
    map: { x: 300, y: 320 },
    partner: { battery: 20 },
    stats: { answered: 0, correct: 0, byCategory: {} },
    settings: { sfx: true, tts: true, bgm: false },
    recent: [],
    battle: null,
    story: null,
    busy: false,
    modal: null
  };

  var $player = null, $enemy = null, joy = { on: false, x: 0, y: 0, target: null }, keys = {};
  var npcs = [];   /* 地图上自己溜达的小动物 */

  /* ================= 基础 ================= */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function fillIcons(root) {
    var nodes = (root || document).querySelectorAll('i[data-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.dataset.ready === '1') continue;
      el.innerHTML = ART.icon(el.dataset.icon);
      el.dataset.ready = '1';
    }
  }

  /* 单文件离线版把图片内联进 window.__ASSETS，网页版则按原路径加载 */
  function assetUrl(p) { return (window.__ASSETS && window.__ASSETS[p]) ? window.__ASSETS[p] : p; }

  function fitStage() {
    var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    $('stage').style.transform = 'scale(' + s.toFixed(4) + ')';
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        chapterIdx: S.chapterIdx,
        player: S.player,
        inventory: S.inventory,
        defeated: S.defeated,
        openedChests: S.openedChests,
        charged: S.charged,
        map: S.map,
        partner: S.partner,
        stats: S.stats,
        settings: S.settings
      }));
    } catch (e) { /* 隐私模式下静默失败 */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      ['chapterIdx', 'player', 'inventory', 'defeated', 'openedChests', 'charged', 'map', 'partner', 'stats', 'settings']
        .forEach(function (k) { if (o[k] !== undefined) S[k] = o[k]; });
      S.chapterIdx = clamp(S.chapterIdx, 0, D.CHAPTERS.length - 1);
    } catch (e) { /* 存档损坏就当新档 */ }
  }

  function toast(msg) {
    var host = S.scene === 'map' ? $('view-map') : (S.scene === 'story' ? $('view-story') : $('view-battle'));
    var el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = 'position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:40;' +
      'background:rgba(255,253,244,.97);border:2px solid #E3D3B4;border-radius:999px;' +
      'padding:9px 24px;font-size:16px;font-weight:700;color:#4A3C28;' +
      'box-shadow:0 6px 18px rgba(0,0,0,.2);pointer-events:none;transition:opacity .35s,top .35s;white-space:nowrap;';
    host.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.top = '4px'; }, 1300);
    setTimeout(function () { el.remove(); }, 1750);
  }

  function setScene(name) {
    S.scene = name;
    $('view-map').classList.toggle('hidden', name !== 'map');
    $('view-battle').classList.toggle('hidden', name !== 'battle');
    $('view-story').classList.toggle('hidden', name !== 'story');
  }

  function setPanel(name) {
    S.panel = name;
    $('panel-explore').classList.toggle('hidden', name !== 'explore');
    $('panel-battle').classList.toggle('hidden', name !== 'battle');
    $('panel-question').classList.toggle('hidden', name !== 'question');
    $('panel-story').classList.toggle('hidden', name !== 'story');
    if (name === 'explore') renderQuest();
  }

  /* ================= 顶栏 ================= */
  function renderTop() {
    var ch = D.CHAPTERS[S.chapterIdx];
    $('chapter-name').textContent = ch.name;
    $('chapter-prog').textContent = (S.chapterIdx + 1) + ' / ' + D.CHAPTERS.length;
    $('stat-battery').textContent = S.inventory.battery;
    $('stat-box').textContent = S.inventory.chargeBox;
    $('stat-badge').textContent = S.inventory.badges;
  }

  /* 底部任务条：告诉孩子现在该干什么 */
  function renderQuest() {
    var row = $('quest-row');
    if (!row) return;
    var ch = D.CHAPTERS[S.chapterIdx];
    var steps = [
      { t: '赢下' + ch.enemy.name, done: S.defeated.indexOf(ch.enemy.id) >= 0 },
      { t: '打开' + ch.chest.name, done: S.openedChests.indexOf(ch.chest.id) >= 0 },
      { t: '给机器猫充电', done: S.charged }
    ];
    var now = -1, i;
    for (i = 0; i < steps.length; i++) { if (!steps[i].done) { now = i; break; } }
    var html = '';
    for (i = 0; i < steps.length; i++) {
      var cls = steps[i].done ? 'qs done' : (i === now ? 'qs now' : 'qs');
      html += '<div class="' + cls + '"><b>' + (steps[i].done ? '✓' : (i + 1)) + '</b>' + steps[i].t + '</div>';
    }
    if (now < 0) html += '<div class="qs now"><b>→</b>去下一站</div>';
    row.innerHTML = html;
  }

  /* ================= 地图 ================= */
  function actorEl(name, height) {
    var el = document.createElement('div');
    el.className = 'actor';
    el.style.width = Math.round(height * SP.aspect(name)) + 'px';
    el.style.height = height + 'px';
    SP.build(el, name);
    return el;
  }

  function placeActor(el, x, y, height) {
    el.style.left = Math.round(x - height * SP.aspect(el.dataset.char) / 2) + 'px';
    el.style.top = Math.round(y - height) + 'px';
  }

  /* 体型：象最大、虎狮次之，兔狐豹小巧（地图上的对手 / 战斗里的对手各一套） */
  var SIZE = {
    elephant: { map: 172, battle: 344 },
    lion: { map: 156, battle: 326 },
    tiger: { map: 152, battle: 318 },
    cheetah: { map: 138, battle: 300 },
    fox: { map: 134, battle: 300 },
    rabbit: { map: 132, battle: 300 },
    cat: { map: 118, battle: 240 },
    dino: { map: 190, battle: 320 }
  };
  function artSize(art, where) {
    var s = SIZE[art] || { map: 132, battle: 300 };
    return where === 'battle' ? s.battle : s.map;
  }

  function renderMap() {
    var ch = D.CHAPTERS[S.chapterIdx];
    var p = ch.points;
    var items = $('map-items'), actors = $('map-actors');
    var mbg = $('map-bg');
    mbg.style.backgroundImage = 'url(' + assetUrl((ch.bg && ch.bg.map) || 'assets/bg/map.webp') + ')';
    mbg.style.backgroundSize = 'cover';
    mbg.style.backgroundPosition = '50% 62%';
    items.innerHTML = '';
    actors.innerHTML = '';
    npcs = [];

    /* 对手 */
    if (S.defeated.indexOf(ch.enemy.id) < 0) {
      var eh = artSize(ch.enemy.art);
      var box = document.createElement('div');
      box.className = 'map-item tappable';
      box.dataset.point = 'enemy';
      box.style.left = Math.round(p.enemy.x - eh * SP.aspect(ch.enemy.art) / 2) + 'px';
      box.style.top = (p.enemy.y - eh) + 'px';
      var lvl = document.createElement('div');
      lvl.className = 'lvl';
      lvl.textContent = 'Lv.' + ch.enemy.lv;
      var en = actorEl(ch.enemy.art, eh);
      en.classList.add('idle');
      var cap = document.createElement('div');
      cap.className = 'cap';
      cap.textContent = ch.enemy.name;
      box.appendChild(lvl); box.appendChild(en); box.appendChild(cap);
      items.appendChild(box);
    }

    /* 宝箱 */
    if (S.openedChests.indexOf(ch.chest.id) < 0) {
      var cb = document.createElement('div');
      cb.className = 'map-item chest tappable';
      cb.dataset.point = 'chest';
      cb.style.left = (p.chest.x - 41) + 'px';
      cb.style.top = (p.chest.y - 92) + 'px';
      var icon = document.createElement('div');
      icon.className = 'icon';
      icon.innerHTML = ART.icon('chest');
      var ccap = document.createElement('div');
      ccap.className = 'cap';
      ccap.textContent = ch.chest.name;
      cb.appendChild(icon); cb.appendChild(ccap);
      items.appendChild(cb);
    }

    /* 机器猫 */
    var cat = actorEl('cat', 118);
    cat.classList.add('idle');
    cat.style.animationDelay = '.9s';
    SP.set(cat, S.charged ? 'charge' : 'low');
    var catBox = document.createElement('div');
    catBox.className = 'map-item tappable';
    catBox.dataset.point = 'cat';
    catBox.style.left = Math.round(p.cat.x - 118 * SP.aspect('cat') / 2) + 'px';
    catBox.style.top = (p.cat.y - 118) + 'px';
    var ccap2 = document.createElement('div');
    ccap2.className = 'cap';
    ccap2.textContent = S.charged ? '充好电啦' : '电量低';
    catBox.appendChild(cat); catBox.appendChild(ccap2);
    items.appendChild(catBox);

    /* 主角 */
    $player = actorEl('dino', 190);
    $player.id = 'map-player';
    $player.classList.add('idle');
    $player.style.position = 'absolute';
    actors.appendChild($player);
    joy.target = null; joy.on = false;
    movePlayerEl();

    spawnNpcs(ch);
    updateHint();
  }

  /* ---------- 地图上自己走动的小动物（让场景"活"起来） ---------- */
  var NPC_POOL = ['rabbit', 'fox', 'cheetah', 'tiger', 'lion', 'elephant'];

  function spawnNpcs(ch) {
    var layer = $('map-npcs');
    if (!layer) return;
    layer.innerHTML = '';
    npcs = [];
    var pool = NPC_POOL.filter(function (n) { return n !== ch.enemy.art; });
    var pts = [ch.points.enemy, ch.points.chest, ch.points.cat, ch.start];
    var n = 4;
    for (var i = 0; i < n; i++) {
      var art = pool[i % pool.length];
      /* 随机找一个不挡住"对手 / 宝箱 / 机器猫"的位置 */
      var px = 0, py = 0, ok = false;
      for (var k = 0; k < 16 && !ok; k++) {
        px = 120 + Math.random() * 980;
        py = 250 + Math.random() * 165;
        ok = pts.every(function (q) { return Math.hypot(q.x - px, q.y - py) > 175; });
      }
      /* 越靠下越大 = 越靠近镜头 */
      var y = py;
      var h = Math.round(46 + (y - 250) / 165 * 34);
      var el = actorEl(art, h);
      el.classList.add('idle');
      el.style.position = 'absolute';
      if (y > 340) el.classList.add('near');
      layer.appendChild(el);
      var npc = {
        el: el, h: h,
        x: px, y: y,
        tx: 0, ty: 0, speed: 0.5 + Math.random() * 0.55,
        wait: Math.random() * 900, face: 1
      };
      pickNpcTarget(npc);
      placeNpc(npc);
      npcs.push(npc);
    }
  }

  function pickNpcTarget(npc) {
    npc.tx = clamp(npc.x + (Math.random() * 460 - 230), 80, 1150);
    npc.ty = clamp(npc.y + (Math.random() * 90 - 45), 236, 412);
  }

  function placeNpc(npc) {
    var w = npc.h * SP.aspect(npc.el.dataset.char);
    npc.el.style.width = Math.round(w) + 'px';
    npc.el.style.height = npc.h + 'px';
    npc.el.style.left = Math.round(npc.x - w / 2) + 'px';
    npc.el.style.top = Math.round(npc.y - npc.h) + 'px';
    npc.el.classList.toggle('flip', npc.face < 0);
  }

  function tickNpcs(dt) {
    if (S.scene !== 'map' || !npcs.length) return;
    dt = dt || 1;
    for (var i = 0; i < npcs.length; i++) {
      var n = npcs[i];
      if (n.wait > 0) {
        n.wait -= dt * 16;
        n.el.classList.remove('walking');
        continue;
      }
      var dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
      if (d < 5) {
        n.wait = 500 + Math.random() * 2200;      /* 走一段就停一下，像真的在逛 */
        pickNpcTarget(n);
        continue;
      }
      var step = Math.min(n.speed * dt * 1.1, d);
      n.x += dx / d * step;
      n.y += dy / d * step;
      n.face = dx < 0 ? -1 : 1;
      n.el.classList.add('walking');
      placeNpc(n);
      if (Math.random() < 0.03) dust(n.x, n.y, -n.face * 10);
    }
  }

  /* 脚下尘土 */
  function dust(x, y, dx) {
    var layer = $('fx-layer');
    if (!layer) return;
    var d = document.createElement('div');
    d.className = 'dust';
    d.style.left = (x - 7) + 'px';
    d.style.top = (y - 10) + 'px';
    d.style.setProperty('--dx', (dx || -8) + 'px');
    layer.appendChild(d);
    setTimeout(function () { d.remove(); }, 520);
  }

  function movePlayerEl() {
    if (!$player) return;
    var h = 190;
    $player.style.left = (S.map.x - h * SP.aspect('dino') / 2) + 'px';
    $player.style.top = (S.map.y - h) + 'px';
  }

  function consumed(key) {
    var ch = D.CHAPTERS[S.chapterIdx];
    if (key === 'enemy') return S.defeated.indexOf(ch.enemy.id) >= 0;
    if (key === 'chest') return S.openedChests.indexOf(ch.chest.id) >= 0;
    if (key === 'cat') return S.charged;
    return true;
  }

  function nearestPoint() {
    var ch = D.CHAPTERS[S.chapterIdx], p = ch.points, best = null, bd = 1e9;
    Object.keys(p).forEach(function (k) {
      if (consumed(k)) return;                        // 已经处理过的点不再参与判定
      var d = Math.hypot(p[k].x - S.map.x, p[k].y - S.map.y);
      if (d < bd) { bd = d; best = { key: k, x: p[k].x, y: p[k].y, dist: d }; }
    });
    return (best && bd < 135) ? best : null;
  }

  function updateHint() {
    var ch = D.CHAPTERS[S.chapterIdx];
    var near = nearestPoint();
    var text;
    if (near) {
      if (near.key === 'enemy') text = ch.enemy.name + '想和你比一比，点爪印开始吧！';
      if (near.key === 'chest') text = '草丛里有宝箱，点爪印打开它！';
      if (near.key === 'cat') text = S.inventory.battery > 0 ? '机器猫电量低，点爪印帮它充电吧！' : '机器猫电量低……可你没有电池了，先打赢对手吧';
    } else {
      text = '用左下角摇杆走路，靠近伙伴就会亮起爪印哦';
    }
    $('map-bubble').textContent = text;
    $('paw-btn').classList.toggle('ready', !!near);
    $('paw-btn').classList.toggle('dim', !near);
  }

  function onMapTap(e) {
    if (S.scene !== 'map' || S.modal) return;
    if (e.target.closest && e.target.closest('#joy, #paw-btn, .map-item button')) return;  /* 摇杆/爪印本身不算走位 */
    var item = e.target.closest ? e.target.closest('.map-item') : null;
    var x, y;
    if (item) {
      var key = item.dataset.point;
      var p = D.CHAPTERS[S.chapterIdx].points[key];
      x = p.x; y = p.y + 46;
    } else {
      var r = $('view-map').getBoundingClientRect();
      var sx = (e.clientX - r.left) / r.width * 1280;
      var sy = (e.clientY - r.top) / r.height * 460;
      x = sx; y = clamp(sy, 210, 430);
    }
    joy.target = { x: x, y: y };
  }

  function tickMap(dt) {
    if (S.scene !== 'map') return;
    dt = dt || 1;
    tickNpcs(dt);
    if (!$player) return;
    var tx = null, ty = null;
    if (joy.on) { tx = S.map.x + joy.x * 60; ty = S.map.y + joy.y * 60; joy.target = null; }
    else if (joy.target) { tx = joy.target.x; ty = joy.target.y; }
    else if (keys.left || keys.right || keys.up || keys.down) {
      tx = S.map.x + (keys.right ? 60 : 0) - (keys.left ? 60 : 0);
      ty = S.map.y + (keys.down ? 60 : 0) - (keys.up ? 60 : 0);
    }
    if (tx === null) { if ($player) $player.classList.remove('walking'); return; }

    var dx = tx - S.map.x, dy = ty - S.map.y;
    var d = Math.hypot(dx, dy);
    if (d < 4) { joy.target = null; $player.classList.remove('walking'); save(); return; }
    var step = Math.min(T.stepPx * dt, d);
    S.map.x = clamp(S.map.x + dx / d * step, 60, 1130);
    S.map.y = clamp(S.map.y + dy / d * step, 220, 424);
    $player.classList.add('walking');
    $player.classList.toggle('flip', dx < -0.5);
    movePlayerEl();
    /* 背景随走位轻微横移，制造"镜头跟着走"的视差 */
    var mb = $('map-bg');
    if (mb) mb.style.backgroundPosition = (44 + (S.map.x - 60) / 1070 * 12).toFixed(1) + '% 62%';
    if (Math.random() < 0.10) dust(S.map.x, S.map.y, dx > 0 ? -9 : 9);
    if (Math.random() < 0.12) A.play('step');
    updateHint();
  }

  /* ================= 互动 ================= */
  function press() {
    if (S.modal || S.busy) return;
    var near = nearestPoint();
    if (!near) { toast('走近一点，爪印才会亮哦'); return; }
    A.play('click');
    if (near.key === 'enemy') startBattle();
    else if (near.key === 'chest') startStory('chest');
    else if (near.key === 'cat') startStory('charge');
  }

  /* ================= 战斗 ================= */
  function startBattle() {
    var ch = D.CHAPTERS[S.chapterIdx];
    var e = ch.enemy;
    S.busy = false;
    S.player.energy = 12;                 /* 每场比拼满能量开打 */
    S.battle = {
      hp: e.hp, maxHp: e.hp, round: 1, burn: 0, shield: 0, combo: 0,
      food: 0, feast: false,
      skill: null, mastered: false
    };
    setScene('battle');
    var bg = $('battle-bg');
    bg.style.backgroundImage = 'url(' + assetUrl((ch.bg && ch.bg.battle) || 'assets/bg/battle.webp') + ')';
    /* 3 章以后直接用地图原图当战斗背景，放大裁一块当地面，省一份素材也不违和 */
    bg.style.backgroundSize = (ch.bg && ch.bg.zoom) ? '150%' : 'cover';
    bg.style.backgroundPosition = (ch.bg && ch.bg.zoom) ? '50% 72%' : '50% 76%';

    var host = $('actor-dino'); SP.build(host, 'dino');
    $player = host;
    host.className = 'actor idle';
    host.style.cssText = '';

    var ehost = $('actor-enemy'); SP.build(ehost, e.art);
    $enemy = ehost;
    ehost.className = 'actor idle';
    ehost.style.cssText = '';
    var bh = artSize(e.art, 'battle');
    ehost.style.width = Math.round(bh * SP.aspect(e.art)) + 'px';
    ehost.style.height = bh + 'px';
    ehost.style.animationDelay = '.5s';

    $('enemy-name').textContent = e.name;
    $('enemy-lv').textContent = 'Lv.' + e.lv;
    $('round-badge').textContent = '第 1 回合';
    $('combo-pill').classList.add('hidden');
    $('shield-tag').classList.add('hidden');
    $player.classList.remove('guard');

    renderBattleUI();
    renderSkillCards();
    setPanel('battle');
    if (S.battle.food === 0) updateFoodBar();
    A.cry(e.art);
    A.speak(e.name + '抢走了' + Chapter.foodOf(ch) + '！选一个技能，答对才能打回去！', e.art);
  }

  /* 小工具：当前章被抢走的食物 */
  var Chapter = {
    foodOf: function (ch) { return (ch.food && ch.food.name) || '食物'; }
  };

  function updateFoodBar() {
    var bar = $('food-bar'), b = S.battle;
    if (!bar || !b) return;
    var slots = bar.querySelectorAll('.food-slot');
    var n = b.food || 0;
    for (var i = 0; i < slots.length; i++) {
      var on = i < n;
      if (on && !slots[i].classList.contains('on')) slots[i].innerHTML = ART.icon(i === 2 ? 'banana' : (i === 1 ? 'grape' : 'apple'));
      if (!on) slots[i].innerHTML = '';
      slots[i].classList.toggle('on', on);
    }
    bar.classList.toggle('full', n >= 3);
    $('food-hint').textContent = n >= 3 ? '满啦！下一击合击' : '攒满 3 份发起合击';
  }

  function feastBanner(text) {
    var el = $('feast-banner');
    if (!el) return;
    el.textContent = text || '合击！';
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); }, 1000);
  }

  function renderBattleUI() {
    var b = S.battle, e = D.CHAPTERS[S.chapterIdx].enemy;
    $('enemy-hp-fill').style.width = Math.max(0, b.hp / b.maxHp * 100) + '%';
    $('enemy-hp-text').textContent = Math.max(0, b.hp) + ' / ' + b.maxHp;
    $('player-hp-fill').style.width = Math.max(0, S.player.hp / S.player.maxHp * 100) + '%';
    $('player-hp-text').textContent = Math.max(0, S.player.hp) + ' / ' + S.player.maxHp;
    $('player-lv').textContent = 'Lv.' + S.player.lv;
    $('player-energy').textContent = '能量 ' + S.player.energy;
    $('shield-tag').classList.toggle('hidden', b.shield <= 0);
    $('round-badge').textContent = '第 ' + b.round + ' 回合';
    updateFoodBar();
    $player && $player.classList.toggle('guard', b.shield > 0);
  }

  function renderSkillCards() {
    var row = $('skill-row');
    row.innerHTML = '';
    var bestPower = -1, bestIdx = -1;
    D.SKILLS.forEach(function (sk, i) {
      if (sk.cost <= S.player.energy && sk.power > bestPower) { bestPower = sk.power; bestIdx = i; }
    });
    D.SKILLS.forEach(function (sk, i) {
      var card = document.createElement('button');
      card.className = 'skill-card' + (sk.cost > S.player.energy ? ' disabled' : '') + (i === bestIdx ? ' best' : '');
      card.dataset.skill = i;
      card.innerHTML = '<span class="ico">' + ART.icon(sk.icon) + '</span>' +
        '<span class="skill-name">' + sk.name + '</span>' +
        '<span class="skill-desc">' + sk.desc + '</span>';
      row.appendChild(card);
    });
  }

  function chooseSkill(i) {
    if (S.busy || S.panel !== 'battle') return;
    var sk = D.SKILLS[i];
    if (S.player.energy < sk.cost) {
      toast('能量不够啦，先用便宜一点的技能');
      A.play('wrong');
      return;
    }
    S.player.energy -= sk.cost;
    S.battle.skill = sk;
    renderBattleUI();
    renderSkillCards();
    showQuestion();
  }

  /* ---------- 题目 ---------- */
  function weakestCat() {
    var best = null, bestRate = 1.1;
    Object.keys(S.stats.byCategory).forEach(function (c) {
      var st = S.stats.byCategory[c];
      if (st.total < 2) return;
      var rate = st.correct / st.total;
      if (rate < bestRate) { bestRate = rate; best = c; }
    });
    return best;
  }

  function pickQuestion() {
    var source = D.QUESTIONS;
    /* 开了 DeepSeek 代理就混进一批自动出的新题（没有就纯内置题库） */
    if (window.AIQ && window.AIQ.ready()) {
      source = D.QUESTIONS.concat(window.AIQ.list());
      if (window.AIQ.count() < 12) window.AIQ.refill(12);
    }
    var pool = source.filter(function (q) { return S.recent.indexOf(q.q) < 0; });
    if (!pool.length) { S.recent = []; pool = source.slice(); }
    var weak = weakestCat();
    if (weak && Math.random() < 0.5) {
      var sub = pool.filter(function (q) { return q.c === weak; });
      if (sub.length) pool = sub;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = list[i]; list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  function showQuestion() {
    var q = pickQuestion();
    S.battle.q = q;
    S.recent.push(q.q);
    if (S.recent.length > 14) S.recent.shift();

    var opts = shuffle(q.o.map(function (text, i) { return { text: text, right: i === q.a }; }));

    $('q-cat').textContent = D.CATS[q.c] || '题目';
    $('q-prompt').textContent = q.q;
    $('q-foot').textContent = '选一个答案，答对就会发动「' + S.battle.skill.name + '」！';

    var row = $('option-row');
    row.innerHTML = '';
    opts.forEach(function (o, i) {
      var el = document.createElement('button');
      el.className = 'option';
      el.dataset.right = o.right ? '1' : '0';
      el.innerHTML = '<span>' + o.text + '</span>';
      el.addEventListener('click', function () { answer(el, o.right); }, { once: true });
      row.appendChild(el);
    });

    setPanel('question');
    A.speak(q.q, 'dino');
  }

  function statsOnAnswer(cat, right) {
    S.stats.answered++;
    var st = S.stats.byCategory[cat] || (S.stats.byCategory[cat] = { total: 0, correct: 0 });
    st.total++;
    if (right) { S.stats.correct++; st.correct++; }
  }

  function answer(el, right) {
    if (S.busy) return;
    var q = S.battle.q;
    statsOnAnswer(q.c, right);

    if (!right) {
      el.classList.add('wrong', 'dead');
      A.play('wrong');
      $('q-foot').innerHTML = '再想想～ 答错的话对手会反击哦';
      S.battle.combo = 0;
      S.battle.awaitRetry = true;
      updateCombo();
      save();
      setTimeout(function () { enemyTurn(); }, 420);
      return;
    }

    el.classList.add('correct');
    var all = $('option-row').querySelectorAll('.option');
    for (var i = 0; i < all.length; i++) all[i].classList.add('dead');
    A.play('correct');
    $('q-foot').innerHTML = '<b>答对啦！</b>' + (q.t ? '　' + q.t : '');

    S.battle.combo++;
    /* 答对 = 抢回一份食物；攒满 3 份这回合变成合击 */
    var feast = false;
    if (S.battle.food >= 3) { S.battle.food = 0; feast = true; }
    else S.battle.food++;
    updateCombo();
    updateFoodBar();
    save();

    var sk = S.battle.skill;
    var dmg = sk.power + (S.player.lv - 1) * 3 + Math.max(0, S.battle.combo - 1) * 3;
    if (feast) dmg += 18;
    playerAttack(sk, dmg, feast);
  }

  function updateCombo() {
    var pill = $('combo-pill');
    if (S.battle && S.battle.combo >= 2) {
      pill.textContent = '连击 ×' + S.battle.combo + '　' + (S.battle.combo >= 3 ? '越打越猛！' : '干得漂亮！');
      pill.classList.remove('hidden');
    } else {
      pill.classList.add('hidden');
    }
  }

  /* ---------- 我方出手 ---------- */
  function playerAttack(sk, dmg, feast) {
    S.busy = true;
    var dino = $player;
    dino.classList.remove('idle');
    dino.classList.add('attack-right');
    SP.set(dino, 'charge');
    A.play('skill');
    A.cry('dino');
    if (feast) { feastBanner('合击！'); A.play('feast'); }

    setTimeout(function () { SP.set(dino, 'fire'); }, T.wind);

    setTimeout(function () {
      /* 命中：顿帧 → 特效 → 伤害 */
      var px = 860, py = 268;
      beam(348, 800, 262);
      sparks(px, py, feast ? 26 : 16);
      ring(px, py);
      shakeScreen(feast);
      SP.set($enemy, 'hit');
      A.cry($enemy.dataset.char);
      $enemy.classList.remove('idle');
      $enemy.classList.add('hurt');
      A.play('hit');
      setTimeout(function () {
        dmgText((feast ? '合击 -' : '-') + dmg, px + 30, py - 40, false);
        S.battle.hp -= dmg;
        renderBattleUI();
        if (S.battle.hp <= 0) { win(); return; }
      }, T.hitstop);
    }, T.impact);

    setTimeout(function () {
      dino.classList.remove('attack-right');
      dino.classList.add('idle');
      SP.set(dino, 'idle');
      $enemy.classList.remove('hurt');
      SP.set($enemy, 'idle');
      afterRound();
    }, T.recover);
  }

  /* 我方出手结算完 → 敌方必定反击一次（互相攻击） */
  function afterRound() {
    var b = S.battle;
    /* 灼烧结算 */
    if (b.burn > 0) {
      b.hp -= D.SKILLS[2].burn;
      b.burn--;
      dmgText('-' + D.SKILLS[2].burn, 930, 210, false);
      renderBattleUI();
      if (b.hp <= 0) { win(); return; }
    }
    enemyTurn({ counter: true });
  }

  /* 一回合收尾：回能量、清技能选择、交回控制权 */
  function endRound() {
    var b = S.battle;
    b.round++;
    b.skill = null;
    S.player.energy = Math.min(12, S.player.energy + 2);   /* 每回合回 2 点能量 */
    S.busy = false;
    renderBattleUI();
    renderSkillCards();
    setPanel('battle');
  }

  /* ---------- 敌方出手 ---------- */
  /* opt.counter = true 时是我方攻击后的反击（伤害打 6 折，不做答错重试那套） */
  function enemyTurn(opt) {
    opt = opt || {};
    var counter = !!opt.counter;
    S.busy = true;
    var e = $enemy;
    var art = e.dataset.char;
    e.classList.remove('idle');
    e.classList.add('attack-left');
    /* 新角色用各自的 attack 姿态，老角色保留 swing 类动作 */
    if (SP.has(art, 'attack')) SP.set(e, 'attack');
    else SP.set(e, art === 'fox' ? 'sweep' : (SP.has(art, 'charge') ? 'charge' : 'idle'));
    A.play('skill');
    A.cry(art);

    setTimeout(function () {
      var dmg = 0;
      var min = D.CHAPTERS[S.chapterIdx].enemy.atkMin;
      var max = D.CHAPTERS[S.chapterIdx].enemy.atkMax;
      dmg = min + Math.floor(Math.random() * (max - min + 1));
      if (counter) dmg = Math.max(1, Math.round(dmg * 0.6));   /* 反击比主动攻击轻 */
      if (S.battle.shield > 0) { dmg = Math.max(1, Math.round(dmg * 0.5)); S.battle.shield--; }

      sparks(380, 300, 10);
      shakeScreen();
      SP.set($player, 'hit');
      $player.classList.remove('idle');
      $player.classList.add('hurt');
      A.play('hit');
      A.cry('dino');
      setTimeout(function () {
        dmgText('-' + dmg, 400, 240, true);
        S.player.hp -= dmg;
        renderBattleUI();
        if (S.player.hp <= 0) { lose(); return; }
      }, T.hitstop);
    }, T.enemyImpact);

    setTimeout(function () {
      e.classList.remove('attack-left');
      e.classList.add('idle');
      SP.set(e, 'idle');
      $player.classList.remove('hurt');
      SP.set($player, 'idle');
      S.busy = false;
      if (S.battle.awaitRetry) {
        /* 答错只挨一下，题目还留着，接着答 */
        S.battle.awaitRetry = false;
        $('q-foot').innerHTML = '没关系，再选一个试试！';
        setPanel('question');
      } else if (counter) {
        endRound();
      } else {
        b_round();
      }
    }, T.enemyRecover);
  }

  function b_round() {
    renderBattleUI();
    setPanel('battle');
    renderSkillCards();
  }

  function win() {
    S.busy = true;
    var ch = D.CHAPTERS[S.chapterIdx];
    var foodName = Chapter.foodOf(ch);
    SP.set($enemy, 'hit');
    A.play('victory');
    A.cry(ch.enemy.art);
    S.defeated.push(ch.enemy.id);
    S.inventory.battery += ch.rewards.battery;
    S.inventory.badges += ch.rewards.badge;
    S.player.energy = Math.min(99, S.player.energy + D.gain.energyPerWin);
    S.player.hp = S.player.maxHp;
    gainExp(ch.rewards.exp);
    save();
    renderTop();
    var last = S.chapterIdx >= D.CHAPTERS.length - 1;
    setTimeout(function () {
      openModal('打赢啦！', [
        '<div class="stat-grid">' +
        box('经验', '+' + ch.rewards.exp + ' 点') +
        box('电池', '+' + ch.rewards.battery + ' 颗') +
        box('徽章', '+' + ch.rewards.badge + ' 枚') +
        '</div>',
        '<p class="story-line">' + ch.enemy.name + '服气啦，把抢走的「' + foodName + '」还了回来！</p>' +
        (last ? '<p class="story-line"><b>全部 10 份食物都抢回来啦，草原上的伙伴今天有得吃！</b></p>' : ''),
        '<div class="story-actions">' +
        '<button class="big-btn" data-act="toChest">去开宝箱</button>' +
        '<button class="big-btn ghost" data-act="toMap">先回地图</button>' +
        '</div>'
      ].join(''));
    }, 700);
  }

  function lose() {
    S.busy = true;
    setTimeout(function () {
      openModal('先歇一会儿', [
        '<p class="story-line">小焰龙被打退啦，不过没关系！回去补满血，再挑战一次。</p>',
        '<div class="story-actions"><button class="big-btn" data-act="retry">再来一次</button></div>'
      ].join(''));
    }, 600);
  }

  function box(label, value) {
    return '<div class="stat-box"><span>' + label + '</span><b>' + value + '</b></div>';
  }

  function gainExp(n) {
    S.player.exp += n;
    while (S.player.exp >= S.player.expToNext) {
      S.player.exp -= S.player.expToNext;
      S.player.lv++;
      S.player.expToNext += 20;
      S.player.maxHp += 10;
      S.player.hp = S.player.maxHp;
      A.play('levelup');
    }
  }

  /* ================= 剧情 ================= */
  function startStory(kind) {
    var ch = D.CHAPTERS[S.chapterIdx];
    S.busy = false;
    S.story = { kind: kind, step: 0 };
    setScene('story');
    var sbg = $('story-bg');
    sbg.style.backgroundImage = 'url(' + assetUrl((ch.bg && ch.bg.story) || 'assets/bg/story.webp') + ')';
    sbg.style.backgroundSize = (ch.bg && ch.bg.zoom) ? '150%' : 'cover';
    sbg.style.backgroundPosition = (ch.bg && ch.bg.zoom) ? '50% 66%' : '50% 68%';

    var actors = $('story-actors');
    actors.innerHTML = '';
    var dino = actorEl('dino', 240);
    dino.classList.add('idle');
    SPD_setPos(dino, kind === 'chest' ? 246 : 520, 452, 240);
    actors.appendChild(dino);

    var cat = actorEl('cat', 200);
    cat.classList.add('idle');
    SP.set(cat, kind === 'chest' ? (S.charged ? 'charge' : 'low') : 'low');
    cat.style.left = '640px';
    cat.style.bottom = '30px';
    SPD_setPos(cat, 800, 430, 200);
    actors.appendChild(cat);
    S.story.cat = cat;

    if (kind === 'chest') {
      $('story-chest').classList.remove('hidden', 'open');
      $('story-chest').innerHTML = ART.icon('chest');
      $('story-lines').textContent = '草地上有一个' + ch.chest.name + '，里面会是什么呢？';
      storyPanel('小焰龙凑过去，用爪子拨了拨箱盖上的锁扣。', '打开看看', 'chestOpen');
    } else {
      $('story-chest').classList.add('hidden');
      $('story-lines').textContent = '机器猫浑身没力气地趴着，屏幕一闪一闪……（背包电池：' + S.inventory.battery + ' 颗）';
      storyPanel('它胸口的电池条只剩最后一格，需要一颗电池才能重新亮起来。',
        S.inventory.battery > 0 ? '给它充电' : '没有电池了', 'charge');
    }
    A.speak($('story-lines').textContent, kind === 'chest' ? 'dino' : 'cat');
  }

  function SPD_setPos(el, x, y, h) {
    el.style.position = 'absolute';
    el.style.left = (x - h * SP.aspect(el.dataset.char) / 2) + 'px';
    el.style.top = (y - h) + 'px';
    el.style.bottom = 'auto';
  }

  function storyPanel(hint, label, act) {
    $('panel-story').innerHTML =
      '<div class="story-line" id="story-hint">' + hint + '</div>' +
      '<div class="story-actions"><button class="big-btn" data-act="' + act + '"' +
      (act === 'charge' && S.inventory.battery <= 0 ? ' disabled style="opacity:.5"' : '') + '>' + label + '</button></div>';
    setPanel('story');
  }

  /* 宝箱里蹦出来的战利品 */
  function popRewards() {
    var box = $('story-chest');
    var icons = ['battery', 'battery', 'star'];
    icons.forEach(function (k, i) {
      var d = document.createElement('div');
      d.className = 'pop-item';
      d.innerHTML = ART.icon(k);
      d.style.left = (-6 + i * 56) + 'px';
      d.style.top = '26px';
      d.style.animationDelay = (i * 120) + 'ms';
      box.appendChild(d);
      setTimeout(function () { d.remove(); }, 1100);
    });
    fillIcons(box);
  }

  function openChest() {    var ch = D.CHAPTERS[S.chapterIdx];
    if (S.openedChests.indexOf(ch.chest.id) >= 0) return;
    S.openedChests.push(ch.chest.id);
    S.inventory.battery += 2;
    S.inventory.chargeBox += 1;
    S.inventory.badges += 1;
    A.play('chest');
    $('story-chest').classList.add('open');
    popRewards();
    $('story-lines').textContent = '哇！里面有 2 颗电池和 1 枚徽章，还找到一个充电盒！';
    A.speak('哇！里面有电池和徽章，还找到一个充电盒', 'dino');
    $('panel-story').innerHTML =
      '<div class="story-line">去找机器猫，把电充给它吧</div>' +
      '<div class="story-actions"><button class="big-btn" data-act="toCat">去找机器猫</button></div>';
    renderTop();
    save();
  }

  function doCharge() {
    if (S.inventory.battery <= 0) { toast('背包里没有电池了'); return; }
    S.inventory.battery -= 1;
    S.inventory.chargeBox = Math.max(0, S.inventory.chargeBox - 1);
    S.charged = true;
    S.partner.battery = 100;
    SP.set(S.story.cat, 'charge');
    A.play('charge');
    $('story-lines').textContent = '机器猫「叮」地亮了起来，屏幕变成满格的绿色：谢谢！前面还有一段路，我们一起去吧！';
    A.speak('机器猫亮了起来，谢谢你，我们一起去吧', 'cat');
    var last = S.chapterIdx >= D.CHAPTERS.length - 1;
    $('panel-story').innerHTML =
      '<div class="story-line">' + (last ? '所有章节都通关啦！' : '通往下一片草地的路打开了') + '</div>' +
      '<div class="story-actions"><button class="big-btn" data-act="nextChapter">' + (last ? '回到第一片草地' : '继续冒险') + '</button></div>';
    renderTop();
    save();
  }

  function nextChapter() {
    closeModal();
    if (S.chapterIdx >= D.CHAPTERS.length - 1) {
      S.chapterIdx = 0;
      S.defeated = [];
      S.openedChests = [];
    } else {
      S.chapterIdx++;
    }
    S.charged = false;
    S.player.hp = S.player.maxHp;
    S.busy = false;
    var ch = D.CHAPTERS[S.chapterIdx];
    S.map = { x: ch.start.x, y: ch.start.y };
    setScene('map');
    renderTop();
    renderMap();
    setPanel('explore');
    save();
  }

  function goToCat() {
    var p = D.CHAPTERS[S.chapterIdx].points.cat;
    S.map = { x: p.x - 30, y: p.y + 70 };
    S.busy = false;
    setScene('map');
    renderMap();
    setPanel('explore');
    toast('点爪印，把电充给机器猫');
  }

  /* ================= 弹窗 ================= */
  function openModal(title, html) {
    S.modal = title;
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = html;
    $('modal-mask').classList.remove('hidden');
    fillIcons($('modal-mask'));
  }
  function closeModal() {
    S.modal = null;
    $('modal-mask').classList.add('hidden');
  }

  function openBook() {
    var html = '';
    D.MONS.forEach(function (m) {
      var unlocked = m.id === 'dino' || m.id === 'cat' || S.defeated.indexOf(m.id) >= 0;
      html += '<div class="mon-card">' +
        '<div class="portrait' + (unlocked ? '' : ' unknown') + '">' +
        '<img src="' + assetUrl('assets/char/' + m.id + '_idle.webp') + '" alt=""></div>' +
        '<div class="info"><b>' + m.name + '</b><p>' + (unlocked ? m.desc : '还没有遇见它，继续往前走就能认识新伙伴。') + '</p></div>' +
        '<div class="tag' + (unlocked ? '' : ' locked') + '">' + (unlocked ? '已认识' : '待遇见') + '</div>' +
        '</div>';
    });
    openModal('伙伴图鉴', html);
  }

  function openBag() {
    var acc = S.stats.answered ? Math.round(S.stats.correct / S.stats.answered * 100) : 0;
    var html = '<div class="bag-grid">' +
      '<div class="bag-item"><i data-icon="battery"></i><div><b>电池 × ' + S.inventory.battery + '</b><span>给机器猫充电用</span></div></div>' +
      '<div class="bag-item"><i data-icon="chest"></i><div><b>充电盒 × ' + S.inventory.chargeBox + '</b><span>从宝箱里找到的</span></div></div>' +
      '<div class="bag-item"><i data-icon="star"></i><div><b>徽章 × ' + S.inventory.badges + '</b><span>打赢伙伴就能拿到</span></div></div>' +
      '<div class="bag-item"><i data-icon="dino"></i><div><b>小焰龙 Lv.' + S.player.lv + '</b><span>血量 ' + S.player.maxHp + ' · 经验 ' + S.player.exp + '/' + S.player.expToNext + '</span></div></div>' +
      '</div>' +
      '<div class="stat-grid" style="margin-top:16px">' +
      box('答题总数', S.stats.answered) + box('答对', S.stats.correct) + box('正确率', acc + '%') +
      '</div>' +
      '<div style="margin-top:6px">';
    Object.keys(D.CATS).forEach(function (c) {
      var st = S.stats.byCategory[c];
      var total = st ? st.total : 0;
      var rate = st && st.total ? Math.round(st.correct / st.total * 100) : 0;
      html += '<div class="cat-bar"><div class="row"><span>' + D.CATS[c] + '</span><span>' +
        (total ? (st.correct + ' / ' + total + '　' + rate + '%') : '还没做过') + '</span></div>' +
        '<div class="track"><i style="width:' + rate + '%"></i></div></div>';
    });
    html += '</div>';
    openModal('我的背包', html);
  }

  /* 试听：轮流用不同角色念一句，用来判断音色差异是否明显 */
  var VOICE_LABEL = { dino: '小焰龙', rabbit: '叶轮兔', fox: '叶尾狐', tiger: '老虎', lion: '金鬃狮', elephant: '大象', cat: '机器猫' };
  var VOICE_TEST = [
    { who: 'dino', text: '嘿！我是小焰龙，充电满格，可以出发啦。' },
    { who: 'rabbit', text: '叶轮兔来啦，比一比谁跑得快？' },
    { who: 'lion', text: '金鬃狮在此，这片食库归我管。' },
    { who: 'elephant', text: '大象走得慢，可每一步都算数。' },
    { who: 'cat', text: '电量百分之百，随时待命。' }
  ];
  var voiceTestIdx = 0;

  function openPause() {
    var st = S.settings;
    var cur = A.voiceName ? A.voiceName('dino') : '';
    openModal('暂停一下', [
      '<div class="setting-row"><span>音效</span><div class="switch' + (st.sfx ? ' on' : '') + '" data-toggle="sfx"></div></div>',
      '<div class="setting-row"><span>语音朗读题目</span><div class="switch' + (st.tts ? ' on' : '') + '" data-toggle="tts"></div></div>',
      '<div class="setting-row"><span>背景音乐</span><div class="switch' + (st.bgm ? ' on' : '') + '" data-toggle="bgm"></div></div>',
      '<div class="setting-row"><span>试听音色</span><button data-voice-test style="border:0;cursor:pointer;' +
        'background:#F2A63B;color:#3A2B12;font-weight:800;font-size:15px;padding:9px 18px;border-radius:999px;' +
        '-webkit-appearance:none;font-family:inherit">听一句</button></div>',
      '<div style="font-size:13px;line-height:1.6;color:#8A7A60;padding:2px 4px 0">当前语音：' + (cur || '系统默认') +
        '<br>想要更像真人，可在 iPad「设置 → 辅助功能 → 朗读内容 → 语音 → 中文」里下载增强/优质语音，再回来试听。</div>',
      '<div class="story-actions" style="justify-content:center;margin-top:18px">',
      '<button class="big-btn" data-act="resume">继续玩</button>',
      '<button class="big-btn ghost" data-act="reset">重新开始</button>',
      '</div>'
    ].join(''));
  }

  /* ================= 特效 ================= */
  function fxHost() { return $('fx-layer'); }

  function sparks(x, y, n) {
    for (var i = 0; i < n; i++) {
      var s = document.createElement('div');
      s.className = 'spark';
      var a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 110;
      s.style.left = (x - 7) + 'px';
      s.style.top = (y - 7) + 'px';
      s.style.setProperty('--dx', Math.cos(a) * r + 'px');
      s.style.setProperty('--dy', Math.sin(a) * r + 'px');
      s.style.animationDelay = (Math.random() * 40) + 'ms';
      fxHost().appendChild(s);
      (function (node) { setTimeout(function () { node.remove(); }, 620); })(s);
    }
  }

  /* 从火龙嘴到对手的火焰束 */
  function beam(x1, x2, y) {
    var b = document.createElement('div');
    b.className = 'beam';
    b.style.left = x1 + 'px';
    b.style.top = y + 'px';
    b.style.width = (x2 - x1) + 'px';
    fxHost().appendChild(b);
    setTimeout(function () { b.remove(); }, 380);
  }

  function ring(x, y) {    var r = document.createElement('div');
    r.className = 'ring';
    r.style.left = (x - 40) + 'px';
    r.style.top = (y - 40) + 'px';
    r.style.width = '80px';
    r.style.height = '80px';
    fxHost().appendChild(r);
    setTimeout(function () { r.remove(); }, 480);
  }

  function dmgText(text, x, y, isHurt) {
    var d = document.createElement('div');
    d.className = 'dmg' + (isHurt ? ' hurt' : '');
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    fxHost().appendChild(d);
    setTimeout(function () { d.remove(); }, 1000);
  }

  function shakeScreen() {
    var v = $('view-battle');
    v.classList.remove('shake');
    void v.offsetWidth;
    v.classList.add('shake');
    setTimeout(function () { v.classList.remove('shake'); }, 400);
  }

  /* ================= 事件 ================= */
  function bind() {
    window.addEventListener('resize', fitStage);

    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-menu]') : null;
      if (btn) {
        A.play('click');
        var m = btn.dataset.menu;
        if (m === 'book') openBook();
        if (m === 'bag') openBag();
        if (m === 'pause') openPause();
        return;
      }
      var act = e.target.closest ? e.target.closest('[data-act]') : null;
      if (act) {
        var a = act.dataset.act;
        A.play('click');
        if (a === 'chestOpen') openChest();
        if (a === 'toCat') goToCat();
        if (a === 'charge') doCharge();
        if (a === 'nextChapter') nextChapter();
        if (a === 'toChest') { closeModal(); startStory('chest'); }
        if (a === 'toMap') { closeModal(); setScene('map'); setPanel('explore'); renderMap(); }
        if (a === 'retry') { closeModal(); S.player.hp = S.player.maxHp; startBattle(); }
        if (a === 'resume') closeModal();
        if (a === 'reset') {
          if (confirm('确定要重新开始吗？进度会清空。')) {
            localStorage.removeItem(SAVE_KEY);
            location.reload();
          }
        }
        return;
      }
      var vt = e.target.closest ? e.target.closest('[data-voice-test]') : null;
      if (vt) {
        var t = VOICE_TEST[voiceTestIdx % VOICE_TEST.length];
        voiceTestIdx++;
        var nx = VOICE_TEST[voiceTestIdx % VOICE_TEST.length];
        vt.textContent = '听一句 · ' + VOICE_LABEL[nx.who];
        A.speak(t.text, t.who);
        return;
      }
      var sw = e.target.closest ? e.target.closest('[data-toggle]') : null;
      if (sw) {
        var k = sw.dataset.toggle;
        S.settings[k] = !S.settings[k];
        sw.classList.toggle('on', S.settings[k]);
        A.setSettings(S.settings);
        save();
        return;
      }
      var sk = e.target.closest ? e.target.closest('[data-skill]') : null;
      if (sk) { chooseSkill(parseInt(sk.dataset.skill, 10)); return; }
      if (e.target.closest && e.target.closest('[data-modal-close]')) { closeModal(); return; }
    });

    $('paw-btn').addEventListener('click', press);
    $('speak-btn').addEventListener('click', function () {
      A.speak($('q-prompt').textContent, 'dino');
    });
    $('modal-mask').addEventListener('click', function (e) {
      if (e.target === $('modal-mask')) closeModal();
    });

    /* 摇杆 */
    var joyEl = $('joy'), knob = $('joy-knob');
    function joyMove(e) {
      if (!joy.on) return;
      var r = joyEl.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
      var len = Math.hypot(dx, dy) || 1;
      if (len > 1) { dx /= len; dy /= len; }
      joy.x = dx; joy.y = dy;
      knob.style.transform = 'translate(' + (dx * 34) + 'px,' + (dy * 34) + 'px)';
    }
    joyEl.addEventListener('pointerdown', function (e) {
      joy.on = true; joyEl.setPointerCapture(e.pointerId); joyMove(e);
    });
    joyEl.addEventListener('pointermove', joyMove);
    joyEl.addEventListener('pointerup', function () {
      joy.on = false; joy.x = joy.y = 0; knob.style.transform = '';
    });
    joyEl.addEventListener('pointercancel', function () {
      joy.on = false; joy.x = joy.y = 0; knob.style.transform = '';
    });

    $('view-map').addEventListener('pointerdown', onMapTap);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w') keys.up = true;
      if (e.key === 'ArrowDown' || e.key === 's') keys.down = true;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); }
    });
    document.addEventListener('keyup', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w') keys.up = false;
      if (e.key === 'ArrowDown' || e.key === 's') keys.down = false;
    });
  }

  /* ================= 循环 ================= */
  var lastT = 0;
  function loop(ts) {
    var dt = lastT ? Math.min(64, ts - lastT) / 16.7 : 1;   /* 按真实帧间隔走，低帧率设备也不会变慢 */
    lastT = ts;
    tickMap(dt);
    requestAnimationFrame(loop);
  }

  /* ================= 启动 ================= */
  /* 分段初始化：某一步在旧浏览器/隐私模式下抛错，不至于把后面全部拖死。
     出错会把原因记到 window.__ERRS（单文件版会在屏幕顶上显示出来）。 */
  function init() {
    var steps = [
      ['读存档', load],
      ['音频设置', function () { A.setSettings(S.settings); }],
      ['图标', function () { fillIcons(document); }],
      ['舞台缩放', fitStage],
      ['绑定事件/摇杆', bind],
      ['顶栏', renderTop],
      ['地图', renderMap],
      ['场景切换', function () { setScene('map'); setPanel('explore'); }],
      ['预加载', function () { SP.preload(); }]
    ];
    for (var i = 0; i < steps.length; i++) {
      try { steps[i][1](); } catch (err) {
        if (window.__showErr) window.__showErr('初始化「' + steps[i][0] + '」失败：' + (err && err.message ? err.message : err));
        if (window.console) console.error('[init]', steps[i][0], err);
      }
    }
    try { requestAnimationFrame(loop); } catch (e2) {}
    window.addEventListener('pointerdown', function once() {
      try { A.unlock(); } catch (e3) {}
      window.removeEventListener('pointerdown', once);
    });
    /* iPad：转屏、Safari 地址栏伸缩、分屏都会改视口，需要重新适配舞台 */
    window.addEventListener('resize', fitStage);
    window.addEventListener('orientationchange', function () { setTimeout(fitStage, 260); });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', fitStage);
      window.visualViewport.addEventListener('scroll', fitStage);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
