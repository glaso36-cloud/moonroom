/* ============================================================
   달빛 사운드 · Web Audio API 로 실제 생성하는 ASMR 3종
   ============================================================ */
(function () {
  const LULLABY = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 523.25,
                   493.88, 523.25, 587.33, 659.25, 587.33, 493.88, 440, 493.88];

  class MoonAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.voice = null;
      this.sources = [];
      this.timers = [];
      this.volume = 0.55;
      this.current = null;
    }

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.ctx.destination);
      }
      return this.ctx;
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.volume * 0.9, this.ctx.currentTime, 0.1);
      }
    }

    _noise(seconds, kind) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * seconds);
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

    _loopNoise(seconds, kind) {
      const src = this.ctx.createBufferSource();
      src.buffer = this._noise(seconds, kind);
      src.loop = true;
      src.start();
      this.sources.push(src);
      return src;
    }

    _timer(fn, ms) {
      const id = setInterval(fn, ms);
      this.timers.push(id);
      return id;
    }

    async play(type) {
      const ctx = this.ensure();
      if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
      this.stop();
      this.current = type;

      const voice = ctx.createGain();
      voice.gain.value = 0.0001;
      voice.connect(this.master);
      this.voice = voice;
      const t = ctx.currentTime;
      voice.gain.exponentialRampToValueAtTime(1, t + 0.9);

      if (type === 'rain') this._rain(voice);
      else if (type === 'fire') this._fire(voice);
      else if (type === 'lullaby') this._lullaby(voice);
      else if (type === 'poem') this._poem(voice);
      else if (type === 'forest') this._forest(voice);
      else if (type === 'sea') this._sea(voice);
      else { this.current = null; return; }
      return this.current;
    }

    _rain(out) {
      const ctx = this.ctx;
      const src = this._loopNoise(2.6, 'white');
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 620;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7200;
      const g = ctx.createGain(); g.gain.value = 0.0001;
      src.connect(hp).connect(lp).connect(g).connect(out);
      g.gain.exponentialRampToValueAtTime(0.30, ctx.currentTime + 1.4);

      // 빗방울
      this._timer(() => {
        if (Math.random() > 0.55) return;
        const t = ctx.currentTime;
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 900 + Math.random() * 1800;
        og.gain.setValueAtTime(0.0001, t);
        og.gain.exponentialRampToValueAtTime(0.028, t + 0.008);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(og).connect(out);
        o.start(t); o.stop(t + 0.2);
      }, 140);

      // 아주 느린 파도 같은 결
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
      const lg = ctx.createGain(); lg.gain.value = 0.05;
      lfo.connect(lg).connect(g.gain);
      lfo.start();
      this.sources.push(lfo);
    }

    _fire(out) {
      const ctx = this.ctx;
      const src = this._loopNoise(3, 'brown');
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 760;
      const g = ctx.createGain(); g.gain.value = 0.0001;
      src.connect(lp).connect(g).connect(out);
      g.gain.exponentialRampToValueAtTime(0.42, ctx.currentTime + 1.2);

      // 장작 타는 소리
      this._timer(() => {
        if (Math.random() > 0.62) return;
        const t = ctx.currentTime;
        const n = ctx.createBufferSource();
        n.buffer = this._noise(0.06, 'white');
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400 + Math.random() * 2200; bp.Q.value = 1.2;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.05, t + 0.006);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        n.connect(bp).connect(ng).connect(out);
        n.start(t);
      }, 110);
    }

    _lullaby(out) {
      const ctx = this.ctx;
      let i = 0;

      // 낮게 깔리는 포근한 패드
      const pad = ctx.createOscillator();
      const padGain = ctx.createGain();
      pad.type = 'sine'; pad.frequency.value = 130.81;
      padGain.gain.value = 0.0001;
      pad.connect(padGain).connect(out);
      padGain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 1.5);
      pad.start();
      this.sources.push(pad);

      const note = () => {
        const t = ctx.currentTime + 0.05;
        const f = LULLABY[i % LULLABY.length];
        i++;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
        env.connect(out);

        const o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.frequency.value = f;
        const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.003;
        const g2 = ctx.createGain(); g2.gain.value = 0.32;
        o1.connect(env);
        o2.connect(g2).connect(env);
        o1.start(t); o2.start(t);
        o1.stop(t + 2.2); o2.stop(t + 2.2);
      };
      note();
      this._timer(note, 1150);
    }

    /* 걸음 효과음 — 숲길(흙·낙엽) / 밤바다(모래) */
    async step(kind) {
      this.stepCount = (this.stepCount || 0) + 1;   // 검증용 카운터
      const ctx = this.ensure();
      if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
      if (!this.stepBus) {
        this.stepBus = ctx.createGain();
        this.stepBus.gain.value = 0.9;
        this.stepBus.connect(this.master);
      }
      const t = ctx.currentTime + 0.005;

      if (kind === 'sand') {
        // 모래 사박사박 — 아주 짧은 고주파 알갱이 두어 개
        for (let i = 0; i < 2; i += 1) {
          const at = t + i * 0.035;
          const n = ctx.createBufferSource();
          n.buffer = this._noise(0.09, 'white');
          const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2100;
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3500; bp.Q.value = 0.9;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(i ? 0.026 : 0.04, at + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 0.085);
          n.connect(hp).connect(bp).connect(g).connect(this.stepBus);
          n.start(at);
        }
        // 살짝 가라앉는 발 디딤
        const th = ctx.createOscillator();
        const tg = ctx.createGain();
        th.type = 'sine';
        th.frequency.setValueAtTime(118, t);
        th.frequency.exponentialRampToValueAtTime(70, t + 0.09);
        tg.gain.setValueAtTime(0.0001, t);
        tg.gain.exponentialRampToValueAtTime(0.045, t + 0.012);
        tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        th.connect(tg).connect(this.stepBus);
        th.start(t); th.stop(t + 0.14);
        return;
      }

      // 흙길·낙엽 — 낮게 깔리는 바스락
      const n = ctx.createBufferSource();
      n.buffer = this._noise(0.16, 'brown');
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1000;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.105, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      n.connect(lp).connect(bp).connect(g).connect(this.stepBus);
      n.start(t);
      // 발 디딤의 낮은 울림
      const th = ctx.createOscillator();
      const tg = ctx.createGain();
      th.type = 'sine';
      th.frequency.setValueAtTime(96, t);
      th.frequency.exponentialRampToValueAtTime(62, t + 0.1);
      tg.gain.setValueAtTime(0.0001, t);
      tg.gain.exponentialRampToValueAtTime(0.05, t + 0.014);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      th.connect(tg).connect(this.stepBus);
      th.start(t); th.stop(t + 0.15);
    }

    /* 별빛 차임 — 희망빛 반짝일 때 */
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
      // 술렁이는 종이 결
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

    /* 밤 시 화면 — 포근한 자장가/오르골 패드 */
    _poem(out) {
      const ctx = this.ctx;
      // 낮게 깔리는 따뜻한 패드 (C3 - G3 - C4)
      [130.81, 196.0, 261.63].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = 'sine'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = 0.0001;
        o.connect(g).connect(out);
        g.gain.exponentialRampToValueAtTime(0.02 / (i + 1) + 0.008, ctx.currentTime + 2.2);
        o.start();
        this.sources.push(o);
      });

      // 오르골 — 아주 느린 펜타토닉 아르페지오
      const BELL = [523.25, 659.25, 783.99, 880, 1046.5, 880, 783.99, 659.25];
      let i = 0;
      const note = () => {
        const t = ctx.currentTime + 0.04;
        const f = BELL[i % BELL.length];
        i += 1;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.072, t + 0.03);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
        env.connect(out);
        const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
        const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.01;
        const g2 = ctx.createGain(); g2.gain.value = 0.14;
        o1.connect(env);
        o2.connect(g2).connect(env);
        o1.start(t); o2.start(t);
        o1.stop(t + 3.5); o2.stop(t + 3.5);
      };
      note();
      this._timer(note, 1750);
    }

    /* 달빛 숲길 — 산들바람 + 은은한 풀벌레 */
    _forest(out) {
      const ctx = this.ctx;
      // 바람
      const wind = this._loopNoise(4.2, 'brown');
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 880;
      const wg = ctx.createGain(); wg.gain.value = 0.0001;
      wind.connect(lp).connect(wg).connect(out);
      wg.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 1.8);
      const lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.07;
      const lg = ctx.createGain(); lg.gain.value = 0.085;
      lfo.connect(lg).connect(wg.gain);
      lfo.start();
      this.sources.push(lfo);

      // 나뭇잎 스치는 높은 결
      const leaves = this._loopNoise(2.4, 'white');
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2500; bp.Q.value = 0.7;
      const lgain = ctx.createGain(); lgain.gain.value = 0.0001;
      leaves.connect(bp).connect(lgain).connect(out);
      lgain.gain.exponentialRampToValueAtTime(0.028, ctx.currentTime + 2.4);

      // 풀벌레 — 두어 번 울다 그치는 귀뚜라미
      this._timer(() => {
        if (Math.random() > 0.62) return;
        const t = ctx.currentTime;
        const base = 3300 + Math.random() * 1400;
        const n = 2 + Math.floor(Math.random() * 3);
        for (let k = 0; k < n; k += 1) {
          const at = t + k * 0.1;
          const o = ctx.createOscillator();
          o.type = 'triangle'; o.frequency.value = base + (Math.random() * 60 - 30);
          const og = ctx.createGain();
          og.gain.setValueAtTime(0.0001, at);
          og.gain.exponentialRampToValueAtTime(0.011 + Math.random() * 0.008, at + 0.01);
          og.gain.exponentialRampToValueAtTime(0.0001, at + 0.075);
          o.connect(og).connect(out);
          o.start(at); o.stop(at + 0.09);
        }
      }, 900);
    }

    /* 밤바다 — 부드럽게 밀려오고 빠지는 파도 */
    _sea(out) {
      const ctx = this.ctx;
      // 파도 몸통
      const wave = this._loopNoise(5, 'brown');
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1150;
      const wg = ctx.createGain(); wg.gain.value = 0.0001;
      wave.connect(lp).connect(wg).connect(out);
      wg.gain.exponentialRampToValueAtTime(0.19, ctx.currentTime + 2.2);
      const lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.115;
      const lg = ctx.createGain(); lg.gain.value = 0.135;
      lfo.connect(lg).connect(wg.gain);
      lfo.start();
      this.sources.push(lfo);

      // 파도 끝의 포말
      const foam = this._loopNoise(3.2, 'white');
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2100;
      const fg = ctx.createGain(); fg.gain.value = 0.0001;
      foam.connect(hp).connect(fg).connect(out);
      const lfo2 = ctx.createOscillator(); lfo2.type = 'sine'; lfo2.frequency.value = 0.115;
      const lg2 = ctx.createGain(); lg2.gain.value = 0.03;
      lfo2.connect(lg2).connect(fg.gain);
      lfo2.start();
      this.sources.push(lfo2);
      fg.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 2.6);
    }

    stop() {
      this.timers.forEach((id) => clearInterval(id));
      this.timers = [];
      const voice = this.voice;
      const sources = this.sources;
      this.voice = null;
      this.sources = [];
      this.current = null;
      if (voice && this.ctx) {
        const t = this.ctx.currentTime;
        try {
          voice.gain.cancelScheduledValues(t);
          voice.gain.setValueAtTime(Math.max(0.0001, voice.gain.value), t);
          voice.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        } catch (e) {}
        setTimeout(() => {
          sources.forEach((s) => { try { s.stop(); } catch (e) {} try { s.disconnect(); } catch (e) {} });
          try { voice.disconnect(); } catch (e) {}
        }, 420);
      } else {
        sources.forEach((s) => { try { s.stop(); } catch (e) {} });
      }
    }
  }

  window.MoonAudio = MoonAudio;
})();
