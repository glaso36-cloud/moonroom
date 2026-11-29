/* ============================================================
   달빛 사운드 — 실제 CC0 녹음 파일을 AudioBuffer로 갭리스 루프 재생
   · assets/audio/{rain,fire,lullaby,poem,forest,sea,cry}.mp3
   · 희망빛 차임·종이 소리는 Web Audio로 그때그때 합성
   ============================================================ */
(function () {
  const BASE = 'assets/audio/';
  const VER = '?v=7';          // 교체된 녹음 파일이 캐시에 가리지 않도록
  // 파일마다 녹음 음량이 달라 체감 크기를 맞춘 재생 트림
  const TRIM = {
    rain: 1.0, fire: 1.9, sea: 1.05, forest: 0.9,
    poem: 0.95, lullaby: 1.2, cry: 1.35
  };
  const FADE_IN = 1.1;      // 초
  const FADE_OUT = 0.4;     // 초

  class MoonAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.voice = null;
      this.source = null;
      this.element = null;      // <audio> 폴백
      this.elementSource = null;
      this.buffers = {};        // type → AudioBuffer (디코딩 캐시)
      this.loading = {};        // type → Promise
      this.volume = 0.55;
      this.current = null;
      this.usingElementFor = null;
    }

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume * 0.9;
        this.master.connect(this.ctx.destination);
      }
      return this.ctx;
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.volume * 0.9, this.ctx.currentTime, 0.1);
      }
      if (this.element) {
        this.element.volume = 1;   // 볼륨은 master 게인이 담당
      }
    }

    /* ---------- 파일 로드(1회) + 디코딩 캐시 ---------- */
    load(type) {
      if (this.buffers[type]) return Promise.resolve(this.buffers[type]);
      if (this.loading[type]) return this.loading[type];
      const ctx = this.ensure();
      const url = BASE + type + '.mp3' + VER;
      const p = fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then((buf) => new Promise((resolve, reject) => {
          // Safari 구형 콜백 시그니처도 함께 지원
          const ret = ctx.decodeAudioData(buf, resolve, reject);
          if (ret && typeof ret.then === 'function') ret.then(resolve, reject);
        }))
        .then((buffer) => {
          this.buffers[type] = buffer;
          delete this.loading[type];
          return buffer;
        })
        .catch((err) => {
          delete this.loading[type];
          this.lastError = `${type}: ${err && err.message ? err.message : err}`;
          return null;
        });
      this.loading[type] = p;
      return p;
    }

    async play(type) {
      if (!TRIM[type]) { this.stop(); return null; }
      const ctx = this.ensure();
      if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }

      if (this.current === type && (this.source || this.element)) return this.current;

      this.stop(type);
      this.current = type;

      const voice = ctx.createGain();
      voice.gain.value = 0.0001;
      voice.connect(this.master);
      this.voice = voice;
      const t = ctx.currentTime;
      voice.gain.setValueAtTime(0.0001, t);
      voice.gain.linearRampToValueAtTime(TRIM[type], t + FADE_IN);

      const buffer = await this.load(type);
      if (this.current !== type) return this.current;   // 로딩 중 다른 소리로 바뀜

      if (buffer) {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        src.connect(voice);
        src.start(0);
        this.source = src;
      } else {
        this._elementFallback(type, voice);              // 디코딩 실패 시 <audio>
      }
      return this.current;
    }

    /* 파일 로드·디코딩이 안 되는 환경(예: file://)을 위한 폴백 */
    _elementFallback(type, voice) {
      try {
        const el = new Audio(BASE + type + '.mp3' + VER);
        el.loop = true;
        el.preload = 'auto';
        const src = this.ctx.createMediaElementSource(el);
        src.connect(voice);
        el.play().catch(() => {});
        this.element = el;
        this.elementSource = src;
        this.usingElementFor = type;
      } catch (e) {
        this.lastError = `${type}: element fallback failed`;
      }
    }

    /* 재생 중인 배경음 정지(다음 play가 있으면 그 소리로 자연스럽게 전환) */
    stop(keepTypeForSwitch) {
      this.current = null;
      const ctx = this.ctx;
      const voice = this.voice;
      const source = this.source;
      const el = this.element;
      const elSrc = this.elementSource;
      this.voice = null;
      this.source = null;
      this.element = null;
      this.elementSource = null;
      this.usingElementFor = null;

      if (el) { try { el.pause(); } catch (e) {} }
      if (elSrc) { try { elSrc.disconnect(); } catch (e) {} }

      if (voice && ctx) {
        const t = ctx.currentTime;
        try {
          voice.gain.cancelScheduledValues(t);
          voice.gain.setValueAtTime(Math.max(0.0001, voice.gain.value), t);
          voice.gain.linearRampToValueAtTime(0.0001, t + FADE_OUT);
        } catch (e) {}
        setTimeout(() => {
          if (source) { try { source.stop(); } catch (e) {} try { source.disconnect(); } catch (e) {} }
          try { voice.disconnect(); } catch (e) {}
        }, FADE_OUT * 1000 + 80);
      } else if (source) {
        try { source.stop(); } catch (e) {}
        try { source.disconnect(); } catch (e) {}
      }
      void keepTypeForSwitch;
    }

    /* ---------- 발걸음 ---------- */
    async step(kind) {
      this.stepCount = (this.stepCount || 0) + 1;   // 검증용 카운터
      const ctx = this.ensure();
      if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
      if (!this.stepBus) {
        this.stepBus = ctx.createGain();
        this.stepBus.gain.value = 0.95;
        this.stepBus.connect(this.master);
      }
      const t = ctx.currentTime + 0.004;
      const bus = this.stepBus;

      if (kind === 'sand') {
        // 모래 사박사박 — 낮게 가라앉는 디딤 + 고르게 흩어지는 알갱이
        const th = ctx.createOscillator();
        const tg = ctx.createGain();
        tg.gain.value = 0.0001;                 // 소스가 시작되기 전 기본 1.0 게인으로 새지 않게
        th.type = 'sine';
        th.frequency.setValueAtTime(128, t);
        th.frequency.exponentialRampToValueAtTime(74, t + 0.1);
        tg.gain.setValueAtTime(0.0001, t);
        tg.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
        tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
        th.connect(tg).connect(bus);
        th.start(t); th.stop(t + 0.15);

        for (let i = 0; i < 3; i += 1) {
          const at = t + i * 0.028 + Math.random() * 0.012;
          const n = ctx.createBufferSource();
          n.buffer = this._noise(0.11, 'white');
          const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200 + Math.random() * 900; bp.Q.value = 1.0;
          const g = ctx.createGain();
          g.gain.value = 0.0001;
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(i === 0 ? 0.22 : 0.16, at + 0.009);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
          n.connect(hp).connect(bp).connect(g).connect(bus);
          n.start(at);
        }
        // 모래알이 흩어지는 잔결
        const f = ctx.createBufferSource();
        f.buffer = this._noise(0.16, 'white');
        const fh = ctx.createBiquadFilter(); fh.type = 'highpass'; fh.frequency.value = 5200;
        const fg = ctx.createGain();
        fg.gain.value = 0.0001;
        fg.gain.setValueAtTime(0.0001, t);
        fg.gain.exponentialRampToValueAtTime(0.05, t + 0.05);
        fg.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
        f.connect(fh).connect(fg).connect(bus);
        f.start(t);
        return;
      }

      // 흙길 — 따뜻하게 가라앉는 발 디딤
      const th = ctx.createOscillator();
      const tg = ctx.createGain();
      tg.gain.value = 0.0001;
      th.type = 'sine';
      th.frequency.setValueAtTime(96, t);
      th.frequency.exponentialRampToValueAtTime(56, t + 0.12);
      tg.gain.setValueAtTime(0.0001, t);
      tg.gain.exponentialRampToValueAtTime(0.30, t + 0.014);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      th.connect(tg).connect(bus);
      th.start(t); th.stop(t + 0.18);

      // 낙엽·흙이 바스락거리는 소리
      const n = ctx.createBufferSource();
      n.buffer = this._noise(0.18, 'brown');
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500 + Math.random() * 500; bp.Q.value = 0.7;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 420;
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.24, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      n.connect(hp).connect(bp).connect(g).connect(bus);
      n.start(t);

      // 마른 잎 부스러지는 짧은 결
      const creak = ctx.createBufferSource();
      creak.buffer = this._noise(0.08, 'white');
      const cb = ctx.createBiquadFilter(); cb.type = 'bandpass'; cb.frequency.value = 2600; cb.Q.value = 1.6;
      const cg = ctx.createGain();
      cg.gain.value = 0.0001;
      cg.gain.setValueAtTime(0.0001, t);
      cg.gain.exponentialRampToValueAtTime(0.09, t + 0.03);
      cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      creak.connect(cb).connect(cg).connect(bus);
      creak.start(t);
    }

    /* 별빛 차임 — 희망빛 반짝일 때 (기존 음색 유지) */
    async chime() {
      const ctx = this.ensure();
      if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
      this.chimeCount = (this.chimeCount || 0) + 1;
      const t = ctx.currentTime + 0.02;
      [1046.5, 1568.0, 2093.0].forEach((f, i) => {
        const at = t + i * 0.13;
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.05 / (i + 1), at + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 1.5 + i * 0.25);
        o.connect(g).connect(this.master);
        o.start(at); o.stop(at + 1.9);
      });
    }

    /* 종이 구기는 사박사박 */
    async crumple() {
      const ctx = this.ensure();
      if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
      const t = ctx.currentTime + 0.01;
      for (let i = 0; i < 5; i += 1) {
        const at = t + i * 0.058 + Math.random() * 0.02;
        const n = ctx.createBufferSource();
        n.buffer = this._noise(0.09, 'white');
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1500 + Math.random() * 2200;
        bp.Q.value = 1.1;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.055 + Math.random() * 0.045, at + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);
        n.connect(bp).connect(g).connect(this.master);
        n.start(at);
      }
      const s2 = ctx.createBufferSource();
      s2.buffer = this._noise(0.5, 'brown');
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700;
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, t);
      sg.gain.exponentialRampToValueAtTime(0.045, t + 0.12);
      sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      s2.connect(lp).connect(sg).connect(this.master);
      s2.start(t);
    }

    /* 쓰레기통에 종이가 떨어지는 '톡' */
    binHit() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const t = ctx.currentTime + 0.005;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(230, t);
      o.frequency.exponentialRampToValueAtTime(118, t + 0.12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.065, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(this.master);
      o.start(t); o.stop(t + 0.2);

      const n = ctx.createBufferSource();
      n.buffer = this._noise(0.1, 'white');
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.exponentialRampToValueAtTime(0.03, t + 0.006);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      n.connect(bp).connect(ng).connect(this.master);
      n.start(t);
    }

    _noise(seconds, kind) {
      const ctx = this.ctx;
      const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'brown') {
          last = (last + 0.018 * w) / 1.018;
          d[i] = last * 3.2;
        } else {
          d[i] = w;
        }
      }
      return buf;
    }
  }

  window.MoonAudio = MoonAudio;
})();
