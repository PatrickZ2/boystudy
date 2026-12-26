/* 声音：柔和的 Web Audio 合成 + 分角色音色（每个人说话 / 出场都不一样），全部离线
   设计要点：
   1) 一条主链路：master → 压缩器 → 输出，另加一条短混响（delay+feedback）让声音不干不刺；
   2) 所有音色都用正弦/三角波 + 慢起慢落包络，不用 long square 那种硬邦邦的方波；
   3) 每个角色有自己的 voice profile（基频、语速、动物叫声），狮子低沉、猎豹快、兔子高、大象闷。 */
(function () {
  var ctx = null, master = null, comp = null, verb = null, noiseBuf = null;
  var settings = { sfx: true, bgm: false, tts: true };
  var bgmTimer = null, bgmStep = 0;

  /* ---------- 每个角色的声音性格 ---------- */
  var VOICE = {
    dino:     { pitch: 1.30, rate: 1.02, gain: 0.85, hat: 'bright' },
    rabbit:   { pitch: 1.55, rate: 1.10, gain: 0.80, hat: 'chirp' },
    fox:      { pitch: 1.38, rate: 1.04, gain: 0.82, hat: 'yip' },
    cheetah:  { pitch: 1.12, rate: 1.16, gain: 0.88, hat: 'chirp' },
    tiger:    { pitch: 0.78, rate: 0.94, gain: 1.00, hat: 'growl' },
    lion:     { pitch: 0.62, rate: 0.90, gain: 1.00, hat: 'roar' },
    elephant: { pitch: 0.50, rate: 0.86, gain: 0.95, hat: 'trumpet' },
    cat:      { pitch: 1.62, rate: 1.06, gain: 0.72, hat: 'beep' }
  };
  function profile(who) { return VOICE[who] || VOICE.dino; }

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.85;
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 22;
      comp.ratio.value = 3.2;
      comp.attack.value = 0.006;
      comp.release.value = 0.22;
      /* 短空间感：让声音听起来像在有墙的屋子里，而不是贴在耳朵上 */
      verb = ctx.createDelay(0.5);
      verb.delayTime.value = 0.17;
      var fb = ctx.createGain(); fb.gain.value = 0.19;
      var vg = ctx.createGain(); vg.gain.value = 0.13;
      verb.connect(fb); fb.connect(verb);
      verb.connect(vg); vg.connect(comp);
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function noise() {
    var c = ensure();
    if (!c) return null;
    if (!noiseBuf) {
      var n = Math.floor(c.sampleRate * 0.5);
      noiseBuf = c.createBuffer(1, n, c.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    }
    return noiseBuf;
  }

  /* 单个柔和音：正弦/三角 + 起音 30ms + 衰减，全部过混响 */
  function tone(freq, dur, type, vol, delay, slideTo, who) {
    var c = ensure();
    if (!c || !settings.sfx) return;
    var t0 = c.currentTime + (delay || 0);
    var p = profile(who);
    var osc = c.createOscillator();
    var g = c.createGain();
    var lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4600;
    osc.type = type || 'sine';
    var f0 = freq * (who ? (0.55 + p.pitch * 0.45) : 1);
    osc.frequency.setValueAtTime(f0, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo * (f0 / freq), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime((vol || 0.12) * (who ? p.gain : 1), t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(lp); lp.connect(g);
    g.connect(master); g.connect(verb);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  /* 气声/摩擦：给爪击、脚步、龙息用，比纯方波温柔得多 */
  function breath(dur, freq, vol, delay, q) {
    var c = ensure();
    if (!c || !settings.sfx) return;
    var buf = noise(); if (!buf) return;
    var t0 = c.currentTime + (delay || 0);
    var src = c.createBufferSource(); src.buffer = buf;
    var bp = c.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = freq || 900; bp.Q.value = q || 0.9;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.05, t0 + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }

  /* ---------- 各种角色叫声：区分度最大的地方 ---------- */
  function cry(who) {
    if (!settings.sfx) return;
    var w = who || 'dino';
    switch (profile(w).hat) {
      case 'roar':      /* 狮吼：低频下压 + 气声 */
        tone(150, 0.55, 'sawtooth', 0.09, 0, 92, w);
        tone(96, 0.60, 'sine', 0.10, 0.02, 70, w);
        breath(0.55, 320, 0.06, 0.02, 0.7);
        break;
      case 'growl':     /* 虎啸：短促、带颤 */
        tone(180, 0.34, 'sawtooth', 0.08, 0, 130, w);
        tone(210, 0.12, 'triangle', 0.06, 0.08, 160, w);
        breath(0.34, 480, 0.05, 0, 1.1);
        break;
      case 'trumpet':   /* 象鸣：上滑的长音 */
        tone(220, 0.62, 'triangle', 0.075, 0, 420, w);
        tone(330, 0.50, 'sine', 0.05, 0.06, 520, w);
        break;
      case 'chirp':     /* 豹/兔：两声轻快啾 */
        tone(880, 0.09, 'triangle', 0.07, 0, 1180, w);
        tone(1180, 0.10, 'triangle', 0.06, 0.10, 900, w);
        break;
      case 'yip':       /* 狐：一短一长 */
        tone(660, 0.08, 'triangle', 0.07, 0, 900, w);
        tone(520, 0.16, 'triangle', 0.06, 0.10, 760, w);
        break;
      case 'beep':      /* 机器猫：电子滴滴 */
        tone(1046, 0.07, 'square', 0.045, 0);
        tone(1318, 0.10, 'square', 0.04, 0.09);
        break;
      default:          /* 小焰龙：暖乎乎的咕噜 */
        tone(420, 0.14, 'triangle', 0.08, 0, 620, w);
        tone(620, 0.16, 'sine', 0.06, 0.08, 480, w);
    }
  }

  var sounds = {
    click: function () { tone(560, 0.09, 'triangle', 0.06, 0, 700); breath(0.05, 1600, 0.02, 0); },
    step: function () { breath(0.08, 420, 0.035, 0, 0.8); },
    /* 答对：五声音阶小上行，尾音带混响，听起来是"叮咚"而不是"哔" */
    correct: function () {
      tone(587, 0.14, 'sine', 0.09, 0);
      tone(740, 0.14, 'sine', 0.08, 0.09);
      tone(880, 0.30, 'triangle', 0.09, 0.18);
      breath(0.16, 2600, 0.02, 0.02);
    },
    wrong: function () {
      tone(392, 0.18, 'sine', 0.07, 0, 330);
      tone(311, 0.24, 'sine', 0.06, 0.13, 262);
    },
    /* 出招：风一样的气声 + 上扬音，不做电锯感 */
    skill: function () {
      breath(0.34, 760, 0.055, 0, 0.7);
      tone(330, 0.26, 'triangle', 0.06, 0, 660);
    },
    hit: function () {
      breath(0.13, 260, 0.075, 0, 0.6);
      tone(150, 0.12, 'sine', 0.09, 0, 90);
      tone(520, 0.10, 'triangle', 0.045, 0.03, 300);
    },
    feast: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.09, i * 0.07); });
      breath(0.3, 1800, 0.03, 0.1);
    },
    chest: function () {
      tone(494, 0.11, 'triangle', 0.075, 0);
      tone(587, 0.11, 'triangle', 0.075, 0.09);
      tone(740, 0.11, 'triangle', 0.075, 0.18);
      tone(988, 0.34, 'sine', 0.09, 0.27);
    },
    levelup: function () {
      [523, 659, 784, 988, 1175].forEach(function (f, i) { tone(f, 0.2, 'sine', 0.08, i * 0.1); });
    },
    charge: function () {
      tone(196, 0.5, 'sine', 0.06, 0, 784);
      tone(392, 0.35, 'triangle', 0.05, 0.2, 900);
      breath(0.5, 2200, 0.025, 0.05, 0.6);
    },
    victory: function () {
      [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, 0.22, 'sine', 0.085, i * 0.11); });
      breath(0.5, 1900, 0.03, 0.3);
    }
  };

  function play(name) {
    if (!settings.sfx) return;
    if (sounds[name]) sounds[name]();
  }

  function pickVoice(who) {
    var list = (window.speechSynthesis.getVoices && window.speechSynthesis.getVoices()) || [];
    var zh = list.filter(function (v) { return /zh[-_]CN|zh[-_]Hans/i.test(v.lang); });
    if (!zh.length) return null;
    /* 用不同嗓音把角色区分开：先按名字挑，挑不到就按角色序号错开 */
    var prefer = {
      dino: /Xiaoxiao|Huihui|Yaoyao|Tingting/i,
      rabbit: /Xiaoyi|Yaoyao|Huihui/i,
      fox: /Xiaoxiao|Tingting/i,
      cheetah: /Yunxi|Kangkang|Yunjian/i,
      tiger: /Yunyang|Kangkang/i,
      lion: /Yunjian|Yunyang|Kangkang/i,
      elephant: /Yunze|Kangkang/i,
      cat: /Xiaoyi|Xiaoxiao/i
    };
    var re = prefer[who];
    if (re) for (var i = 0; i < zh.length; i++) if (re.test(zh[i].name)) return zh[i];
    var seed = (who || '').length;
    return zh[seed % zh.length];
  }

  /* TTS：每个角色自己的音高/语速；who 传角色 id（dino/rabbit/lion…） */
  function speak(text, who) {
    if (!settings.tts || !text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var p = profile(who);
      var u = new SpeechSynthesisUtterance(text.replace(/[～~]/g, '，'));
      u.lang = 'zh-CN';
      u.rate = p.rate * 0.92;
      u.pitch = Math.max(0.4, Math.min(1.9, p.pitch));
      u.volume = 0.95;
      var v = pickVoice(who);
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) { /* 没语音就静默降级 */ }
  }

  function stopSpeak() {
    if ('speechSynthesis' in window) try { window.speechSynthesis.cancel(); } catch (e) {}
  }

  /* 背景音乐：很轻的拨弦分解和弦，音量压到 0.02，不抢语音 */
  var melody = [523, 659, 784, 659, 587, 698, 880, 698];
  function startBgm() {
    stopBgm();
    if (!settings.bgm) return;
    bgmTimer = setInterval(function () {
      if (!settings.bgm) return;
      var c = ensure(); if (!c) return;
      var f = melody[bgmStep % melody.length];
      var bar = Math.floor(bgmStep / 8) % 2;
      bgmStep++;
      var t0 = c.currentTime;
      [f, f * 1.5].forEach(function (ff, k) {
        var osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(ff * (bar ? 0.5 : 1), t0 + k * 0.04);
        g.gain.setValueAtTime(0.0001, t0 + k * 0.04);
        g.gain.exponentialRampToValueAtTime(0.016, t0 + 0.05 + k * 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
        osc.connect(g); g.connect(master); g.connect(verb);
        osc.start(t0 + k * 0.04); osc.stop(t0 + 0.5);
      });
    }, 420);
  }
  function stopBgm() { if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; } }

  window.GameAudio = {
    play: play,
    speak: speak,
    cry: cry,
    stopSpeak: stopSpeak,
    unlock: ensure,
    setSettings: function (s) {
      settings.sfx = !!s.sfx;
      settings.tts = !!s.tts;
      settings.bgm = !!s.bgm;
      if (settings.bgm) startBgm(); else stopBgm();
    },
    getSettings: function () { return Object.assign({}, settings); }
  };
})();
