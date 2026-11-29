/* ============================================================
   달빛방 v2 · 앱 로직
   사람 캐릭터 · 밤하늘 시 오프닝 · 세 끼 식단 종합 분석
   · 음성/버튼 수고했다 말하기(산책 말풍선 연결) · 밤바다 산책
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const STORE = 'moonroom.v2';
  const OLD_STORE = 'moonroom.v1';
  const NAME = '예은';

  /* ---------------- 상태 ---------------- */
  const defaultCharacter = {
    gender: 'girl',
    hairStyle: 'bob', hairColor: 'chestnut', skin: 'peach', eyes: 'happy',
    blush: true, outfit: 'star', acc: 'nightcap', prop: 'doll'
  };
  const defaultState = {
    onboarded: false,
    character: { ...defaultCharacter },
    letters: [],
    moods: [],
    meals: [],          // { date, slot, id, name, emoji, kcal, carb, protein, fat, sodium, sugar, satfat, fiber, at }
    comforts: [],       // { date, at, text, source }  — 음성/버튼으로 남긴 수고했다 말
    walk: { date: '', steps: 0 },
    walkTheme: 'forest',
    sound: { volume: 0.55, poem: true, walk: true, steps: true },
    poemSeen: {},
    analysisSeen: {},
    demoSeeded: false
  };

  let state = load();
  const session = {
    dayOffset: 0,
    lightsOff: false,
    moodDraft: null,
    mealSlot: 'breakfast',
    photos: {},
    poem: { lines: [], index: 0, open: false, source: '' },
    walk: { running: false, start: 0, elapsed: 0, steps: 0, timer: null },
    petting: false,
    cry: { state: 'idle', timer: null, wipeTimer: null, resetTimer: null },
    voice: { rec: null, listening: false, lastText: '', patText: '오늘도 수고했어' }
  };

  const audio = new window.MoonAudio();

  function load() {
    try {
      const raw = localStorage.getItem(STORE) || localStorage.getItem(OLD_STORE);
      if (!raw) return structuredClone(defaultState);
      const s = JSON.parse(raw);
      const merged = {
        ...structuredClone(defaultState), ...s,
        character: { ...defaultCharacter, ...(s.character || {}) },
        walk: { ...defaultState.walk, ...(s.walk || {}) },
        sound: { ...defaultState.sound, ...(s.sound || {}) },
        poemSeen: { ...(s.poemSeen || {}) },
        analysisSeen: { ...(s.analysisSeen || {}) }
      };
      // v1 동물 캐릭터 값 정리 (사람 캐릭터에 없는 키는 버린다)
      const c = merged.character;
      if (!window.MoonChar) return merged;
      if (c.gender !== 'boy' && c.gender !== 'girl') c.gender = 'girl';
      const styles = window.MoonChar.styles[c.gender];
      if (!c.hairStyle || !styles.includes(c.hairStyle)) c.hairStyle = styles[0];
      if (!c.hairColor) c.hairColor = defaultCharacter.hairColor;
      if (!c.skin) c.skin = defaultCharacter.skin;
      if (!c.outfit || !['star', 'cloud', 'mint', 'knit'].includes(c.outfit)) c.outfit = defaultCharacter.outfit;
      if (!['nightcap', 'ribbon', 'starpin', 'none'].includes(c.acc)) c.acc = defaultCharacter.acc;
      if (!['doll', 'book', 'mug', 'flower', 'none'].includes(c.prop)) c.prop = defaultCharacter.prop;
      if (!merged.meals) merged.meals = [];
      if (!merged.comforts) merged.comforts = [];
      return merged;
    } catch (e) { return structuredClone(defaultState); }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }
  function today() { const d = new Date(); if (session.dayOffset) d.setDate(d.getDate() + session.dayOffset); return d; }

  /* ---------------- 예시 기록 (지울 수 있음) ---------------- */
  function seedDemoIfNeeded() {
    if (state.demoSeeded) return;
    state.demoSeeded = true;
    const d1 = dkey(addDays(new Date(), -1));
    const d2 = dkey(addDays(new Date(), -2));
    const d3 = dkey(addDays(new Date(), -3));
    if (!state.moods.length) {
      state.moods.push(
        { date: d1, mood: 'tired', memo: '하루 종일 앉아 있었더니 어깨가 뻐근했다.', demo: true },
        { date: d2, mood: 'calm', memo: '저녁에 따뜻한 차 한 잔. 그걸로 좋았다.', demo: true }
      );
    }
    if (!state.letters.length) {
      state.letters.push(
        { date: d1, text: '오늘의 나, 그래도 끝까지 해냈잖아. 내일은 조금 천천히.', demo: true },
        { date: d3, text: '잘 쉬는 연습을 시작해 보자. 아무것도 안 해도 괜찮아.', demo: true }
      );
    }
    save();
  }

  /* ---------------- 밤하늘 별 ---------------- */
  let seed = 20261129;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  function makeStars(el, n, opts) {
    if (!el) return;
    const o = opts || {};
    let html = '';
    for (let i = 0; i < n; i++) {
      const size = 1 + rnd() * (o.big ? 2.2 : 1.6);
      html += `<span style="left:${(rnd() * 100).toFixed(2)}%;top:${(rnd() * (o.height || 100)).toFixed(2)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;opacity:${(0.25 + rnd() * 0.55).toFixed(2)};animation-delay:${(rnd() * 5).toFixed(2)}s"></span>`;
    }
    el.innerHTML = html;
  }

  /* ---------------- 토스트 ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ================= 캐릭터 ================= */
  function charOpts(extra) {
    return Object.assign({}, state.character, extra || {});
  }
  function renderBedChar() {
    const mood = session.petting ? 'happy' : (session.lightsOff ? 'sleep' : 'awake');
    $('#bedChar').innerHTML = window.MoonChar.render(charOpts({ mood, prop: 'none', legs: false }));
  }
  function renderCzChar() {
    $('#czChar').innerHTML = window.MoonChar.render(charOpts({ ...draft, mood: 'happy', halo: true, legs: true }));
  }
  function renderWalkChar() {
    const mood = session.cry.state === 'crying' ? 'cry'
      : session.cry.state === 'wipe' ? 'wipe'
        : session.cry.state === 'comforted' ? 'calm'
          : 'awake';
    $('#walkChar').innerHTML = window.MoonChar.render(charOpts({ mood, legs: true, prop: 'none' }));
  }
  function renderDeskChar() {
    $('#deskChar').innerHTML = window.MoonChar.render(charOpts({ mood: 'awake', prop: 'none', legs: false }));
  }
  function refreshCharacters() {
    renderBedChar(); renderWalkChar(); renderDeskChar(); buildDeskScene();
  }

  /* ================= 탭 ================= */
  function switchTab(name) {
    $$('.tab').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === name));
    $$('.screen').forEach((s) => s.classList.toggle('is-active', s.dataset.screen === name));
    $('#screens').scrollTop = 0;
    if (name === 'sleep') renderSleep();
    if (name === 'diet') renderDiet();
    if (name === 'mood') renderMood();
    if (name === 'walk') {
      renderWalkChar(); renderWalk();
      if (session.walk.running) { walkBgmStart(); startSteps(); }   // 걷던 중이면 돌아오면 다시 흐른다
    } else {
      stopSteps();
      if (walkBgm.type || (audio.current && AMBIENT[audio.current])) walkBgmStop();
    }
  }
  $$('.tab').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  /* ================= 커스터마이징 ================= */
  let draft = { ...defaultCharacter };
  let czMode = 'onboard';

  const GENDER_OPTIONS = [['girl', '여자', '♀'], ['boy', '남자', '♂']];
  const HAIR_OPTIONS = {
    girl: [['bob', '단발'], ['long', '긴 생머리'], ['pony', '포니테일'], ['half', '반묶음']],
    boy: [['shortcut', '숏컷'], ['dandy', '댄디컷'], ['part', '가르마'], ['perm', '부드러운 펌']]
  };

  const PRESETS = {
    girl: {
      bob:  { gender: 'girl', hairStyle: 'bob',  hairColor: 'chestnut', skin: 'peach', eyes: 'happy',  blush: true, outfit: 'star',  acc: 'nightcap', prop: 'doll' },
      long: { gender: 'girl', hairStyle: 'long', hairColor: 'cocoa',    skin: 'porcelain', eyes: 'sparkle', blush: true, outfit: 'cloud', acc: 'starpin', prop: 'book' },
      half: { gender: 'girl', hairStyle: 'half', hairColor: 'milktea',  skin: 'beige', eyes: 'sleepy', blush: true, outfit: 'knit',  acc: 'ribbon', prop: 'mug' },
      pony: { gender: 'girl', hairStyle: 'pony', hairColor: 'lavender', skin: 'peach', eyes: 'awake',  blush: true, outfit: 'mint',  acc: 'none', prop: 'flower' }
    },
    boy: {
      dandy:    { gender: 'boy', hairStyle: 'dandy',    hairColor: 'cocoa',    skin: 'peach', eyes: 'awake',  blush: false, outfit: 'knit',  acc: 'none',    prop: 'book' },
      shortcut: { gender: 'boy', hairStyle: 'shortcut', hairColor: 'chestnut', skin: 'beige', eyes: 'happy',  blush: false, outfit: 'mint',  acc: 'starpin', prop: 'none' },
      part:     { gender: 'boy', hairStyle: 'part',     hairColor: 'ash',      skin: 'porcelain', eyes: 'awake', blush: false, outfit: 'cloud', acc: 'none', prop: 'mug' },
      perm:     { gender: 'boy', hairStyle: 'perm',     hairColor: 'milktea',  skin: 'peach', eyes: 'sleepy', blush: false, outfit: 'star',  acc: 'none', prop: 'doll' }
    }
  };
  const PRESET_LABELS = {
    girl: [['bob', '포근 단발'], ['long', '달빛 생머리'], ['half', '구름 반묶음'], ['pony', '산들 포니테일']],
    boy: [['dandy', '포근 댄디'], ['shortcut', '달빛 숏컷'], ['part', '별밤 가르마'], ['perm', '구름 펌']]
  };

  const OPTIONS = {
    hairColor: [['cocoa', '밤흑갈'], ['chestnut', '밤색'], ['ash', '애쉬브라운'], ['milktea', '밀크티'], ['rose', '로즈브라운'], ['lavender', '라벤더']],
    skin: [['porcelain', '밝은 살구'], ['peach', '살구'], ['beige', '웜 베이지'], ['cocoa', '코코아']],
    eyes: [['awake', '동그란 눈'], ['happy', '방긋'], ['sleepy', '졸린 눈'], ['sparkle', '반짝']],
    blush: [[true, '볼터치 있어요'], [false, '볼터치 없이']],
    outfit: [['star', '별잠옷'], ['cloud', '구름잠옷'], ['mint', '민트 파자마'], ['knit', '포근 니트']],
    acc: [['nightcap', '밤모자'], ['ribbon', '리본'], ['starpin', '별핀'], ['none', '없음']],
    prop: [['doll', '곰인형'], ['book', '책'], ['mug', '머그컵'], ['flower', '작은 꽃'], ['none', '없음']]
  };

  function hairChips() {
    return HAIR_OPTIONS[draft.gender].map(([v, l]) =>
      `<button class="opt-chip" data-key="hairStyle" data-val="${v}">${l}</button>`).join('');
  }
  function presetChips() {
    return PRESET_LABELS[draft.gender].map(([k, l]) =>
      `<button class="preset-chip" data-preset="${k}"><span class="preset-dot" style="background:${window.MoonChar.hairHex(PRESETS[draft.gender][k].hairColor)}"></span>${l}</button>`).join('');
  }

  function buildCustomizer() {
    const chip = (key, val, label) =>
      `<button class="opt-chip" data-key="${key}" data-val="${String(val)}">${label}</button>`;
    $('#optGender').innerHTML = GENDER_OPTIONS.map(([v, l, ico]) =>
      `<button class="gender-chip" data-gender="${v}" aria-label="${l} 캐릭터"><span class="g-ico" aria-hidden="true">${ico}</span>${l}</button>`).join('');
    $('#optHairColor').innerHTML = OPTIONS.hairColor.map(([v, l]) =>
      `<button class="swatch" data-key="hairColor" data-val="${v}" title="${l}" aria-label="${l}" style="background:${window.MoonChar.hairHex(v)}"></button>`).join('');
    $('#optSkin').innerHTML = OPTIONS.skin.map(([v, l]) =>
      `<button class="swatch" data-key="skin" data-val="${v}" title="${l}" aria-label="${l}" style="background:${window.MoonChar.skinHex(v)}"></button>`).join('');
    $('#optEyes').innerHTML = OPTIONS.eyes.map(([v, l]) => chip('eyes', v, l)).join('');
    $('#optBlush').innerHTML = OPTIONS.blush.map(([v, l]) => chip('blush', v, l)).join('');
    $('#optOutfit').innerHTML = OPTIONS.outfit.map(([v, l]) => chip('outfit', v, l)).join('');
    $('#optAcc').innerHTML = OPTIONS.acc.map(([v, l]) => chip('acc', v, l)).join('');
    $('#optProp').innerHTML = OPTIONS.prop.map(([v, l]) => chip('prop', v, l)).join('');
    syncCustomizer();
  }

  function syncCustomizer() {
    if (!HAIR_OPTIONS[draft.gender].some(([v]) => v === draft.hairStyle)) {
      draft.hairStyle = HAIR_OPTIONS[draft.gender][0][0];
    }
    $('#optHairStyle').innerHTML = hairChips();
    $('#czPresets').innerHTML = presetChips();
    $$('.gender-chip', $('#customizer')).forEach((b) => b.classList.toggle('active', b.dataset.gender === draft.gender));
    $$('.opt-chip, .swatch', $('#customizer')).forEach((btn) => {
      const k = btn.dataset.key;
      if (!k) return;
      let v = btn.dataset.val;
      if (k === 'blush') v = v === 'true';
      btn.classList.toggle('active', draft[k] === v);
    });
    renderCzChar();
  }

  $('#customizer').addEventListener('click', (e) => {
    const g = e.target.closest('.gender-chip');
    if (g) {
      const next = g.dataset.gender;
      if (draft.gender !== next) {
        draft.gender = next;
        draft.hairStyle = HAIR_OPTIONS[next][0][0];
        draft.blush = next === 'girl';   // 남자 기본값은 볼터치 없이
        if (next === 'boy' && draft.acc === 'ribbon') draft.acc = 'none';
        syncCustomizer();
      }
      return;
    }
    const p = e.target.closest('.preset-chip');
    if (p) {
      const preset = PRESETS[draft.gender][p.dataset.preset];
      if (preset) { draft = { ...preset }; syncCustomizer(); }
      return;
    }
    const o = e.target.closest('.opt-chip, .swatch');
    if (o && o.dataset.key) {
      let v = o.dataset.val;
      if (o.dataset.key === 'blush') v = v === 'true';
      draft[o.dataset.key] = v;
      syncCustomizer();
    }
  });

  function openCustomizer(mode) {
    czMode = mode || 'edit';
    draft = { ...state.character };
    $('#czEyebrow').textContent = czMode === 'onboard' ? '처음 만나는 밤' : '달빛 친구 꾸미기';
    $('#czTitle').textContent = czMode === 'onboard' ? '나를 닮은 친구를 만들어요' : '달빛 친구를 다시 꾸며요';
    $('#czSub').textContent = czMode === 'onboard' ? '' : '언제든 바꿀 수 있어요. 지금 마음에 드는 모습으로.';
    $('#czSub').hidden = czMode === 'onboard';
    $('#czStart').textContent = czMode === 'onboard' ? '이대로 시작할게요' : '이대로 저장할게요';
    $('#customizer').hidden = false;
    $('#customizer').scrollTop = 0;
    syncCustomizer();
  }
  function closeCustomizer() { $('#customizer').hidden = true; }

  $('#czStart').addEventListener('click', () => {
    state.character = { ...draft };
    state.onboarded = true;
    save();
    closeCustomizer();
    refreshCharacters();
    toast(czMode === 'onboard' ? `${NAME} 님의 달빛 친구가 태어났어요` : '달빛 친구를 새로 꾸몄어요');
    if (czMode === 'onboard') {
      switchTab('sleep');
      setTimeout(() => openPoem(), 420);
    }
  });

  $('#settingsBtn').addEventListener('click', () => openCustomizer('edit'));

  /* ================= 잠자리 ================= */
  function syncLights() {
    const card = $('#bedCard');
    card.classList.toggle('lights-off', session.lightsOff);
    $('#lightBtnText').textContent = session.lightsOff ? '불 켜기' : '불 끄기';
    renderBedChar();
  }

  function pet() {
    if (session.petting) return;
    session.petting = true;
    const card = $('#bedCard');
    card.classList.add('petting');
    const captions = ['몽글몽글…', '포근포근, 기분이 좋아요', '더 쓰다듬어 주세요'];
    $('#petCaption').textContent = captions[Math.floor(Math.random() * captions.length)];
    let html = '';
    for (let i = 0; i < 8; i++) {
      html += `<i style="left:${28 + Math.random() * 46}%;top:${38 + Math.random() * 26}%;--d:${(i * 0.09).toFixed(2)}s"></i>`;
    }
    $('#petSparkles').innerHTML = html;
    renderBedChar();
    setTimeout(() => {
      session.petting = false;
      card.classList.remove('petting');
      renderBedChar();
    }, 2400);
  }
  $('#petBtn').addEventListener('click', pet);

  $('#lightBtn').addEventListener('click', () => {
    session.lightsOff = !session.lightsOff;
    syncLights();
    if (session.lightsOff) toast('잘자요, 굿나잇 🌙');
  });

  /* ---------- 편지 ---------- */
  const deskBackSVG = () => `
    <svg viewBox="0 0 360 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="dwall" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stop-color="#3d3160"/><stop offset="1" stop-color="#2b2449"/>
        </linearGradient>
        <radialGradient id="dglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#ffdfa6" stop-opacity=".85"/><stop offset="0.5" stop-color="#ffcf88" stop-opacity=".30"/>
          <stop offset="1" stop-color="#ffcf88" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="dcone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe3ad" stop-opacity=".26"/><stop offset="1" stop-color="#ffe3ad" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="360" height="168" fill="url(#dwall)"/>
      <circle cx="286" cy="64" r="92" fill="url(#dglow)"/>
      <path d="M258 52h56l20 48h-96Z" fill="url(#dcone)"/>

      <g opacity=".75">
        <rect x="34" y="22" width="46" height="46" rx="10" fill="#3a2f58" stroke="#5c4c84" stroke-width="1.6"/>
        <path d="m57 33 2.6 6.2 6.2 2.6-6.2 2.6-2.6 6.2-2.6-6.2-6.2-2.6 6.2-2.6Z" fill="#f3d99f" opacity=".85"/>
        <circle cx="70" cy="57" r="1.4" fill="#f6e6c4" opacity=".7"/>
        <circle cx="48" cy="52" r="1.1" fill="#f6e6c4" opacity=".55"/>
      </g>

      <ellipse cx="286" cy="104" rx="22" ry="5" fill="#4c3728" opacity=".55"/>
      <rect x="283" y="72" width="6" height="32" rx="3" fill="#d3aa72"/>
      <path d="M262 74h48l-7-22h-34Z" fill="#f8e0b0"/>
      <path d="M262 74h48l-2 5h-44Z" fill="#eacb90"/>
      <path d="M276 61h20" stroke="#fff6d8" stroke-width="3" opacity=".8" stroke-linecap="round"/>
    </svg>`;

  const deskFrontSVG = (skinBase, skinShade) => `
    <svg viewBox="0 0 360 168" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="dwood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#b07f56"/><stop offset="0.16" stop-color="#966644"/><stop offset="1" stop-color="#6d4934"/>
        </linearGradient>
      </defs>
      <rect x="0" y="104" width="360" height="64" fill="url(#dwood)"/>
      <rect x="0" y="104" width="360" height="5" fill="#c99665" opacity=".95"/>
      <path d="M0 126h360M0 149h360" stroke="#5b3c2a" stroke-width="1.5" opacity=".32"/>
      <path d="M28 116c26-3 42-2 66 1M236 138c24-4 44-4 66 0" stroke="#7d5338" stroke-width="1.3" opacity=".5" fill="none"/>

      <g>
        <rect x="12" y="84" width="46" height="10" rx="2.5" fill="#b9a0d8"/>
        <rect x="16" y="94" width="42" height="10" rx="2.5" fill="#e7d3b6"/>
        <rect x="20" y="104" width="38" height="9" rx="2.5" fill="#a9cdbd"/>
        <path d="M58 66h13v21a4.5 4.5 0 0 1-4.5 4.5h-4A4.5 4.5 0 0 1 58 87Z" fill="#f0dfc4"/>
        <path d="M71 71h3a4.5 4.5 0 0 1 0 9h-3" stroke="#e2cda9" stroke-width="2" fill="none"/>
      </g>

      <g transform="rotate(-3 168 132)">
        <rect x="118" y="106" width="106" height="62" rx="4" fill="#fffbf0"/>
        <rect x="118" y="106" width="106" height="62" rx="4" fill="none" stroke="#e7d8bd" stroke-width="1.2"/>
        <path d="M128 122h86M128 131h86M128 140h58" stroke="#e7ddc9" stroke-width="1.2" opacity=".8"/>
        <rect x="120" y="104" width="10" height="10" rx="2" fill="#f4c7cf" opacity=".6"/>
      </g>
      <g class="scribble" fill="none" stroke="#6b5878" stroke-width="1.7" stroke-linecap="round" opacity=".85">
        <path d="M128 150c8-4 16 3 24-1s14 2 22-2"/>
        <path d="M128 157c10-3 18 2 26-1"/>
        <path d="M182 149c6-3 12 1 18-2"/>
      </g>

      <g class="writing-hand">
        <path d="M191 137 224 105" stroke="#e0a95f" stroke-width="7" stroke-linecap="round"/>
        <path d="M191 137 197 131" stroke="#4a3b45" stroke-width="6" stroke-linecap="round"/>
        <path d="M224 105 228 101" stroke="#f0c98f" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="205" cy="119" rx="9.4" ry="8" fill="${skinBase}" transform="rotate(-40 205 119)"/>
        <circle cx="199" cy="124" r="3.1" fill="${skinBase}"/>
        <ellipse cx="202" cy="115" rx="3" ry="2.2" fill="${skinShade}" opacity=".5"/>
      </g>
    </svg>`;

  function buildDeskScene() {
    const skin = window.MoonChar.skinHex(state.character.skin);
    $('#deskBg').innerHTML = deskBackSVG();
    $('#deskFront').innerHTML = deskFrontSVG(skin, 'rgba(0,0,0,.16)');
    renderDeskChar();
  }

  function letterDateLabel(dateStr, base) {
    const d = new Date(dateStr + 'T00:00:00');
    const t = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    const diff = Math.round((t - d) / 86400000);
    if (diff === 0) return '오늘';
    if (diff === 1) return '어제';
    if (diff === 2) return '그저께';
    if (diff > 2 && diff < 7) return `${diff}일 전`;
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  }

  function renderLetters() {
    const base = today();
    const key = dkey(base);
    const all = state.letters;
    const todaysLetter = all.find((l) => l.date === key);
    const past = all.filter((l) => l.date < key).sort((a, b) => (a.date < b.date ? 1 : -1));

    const input = $('#letterInput');
    if (document.activeElement !== input) input.value = todaysLetter ? todaysLetter.text : '';

    let html = '';
    if (todaysLetter) {
      html += `<div class="letter-item today">
        <div class="li-head"><span>오늘 남긴 문구</span><span style="margin-left:auto">${todaysLetter.text.length}/80</span></div>
        <div class="li-text">${escapeHtml(todaysLetter.text)}</div>
      </div>`;
    }
    if (past.length) {
      html += `<p class="stack-label">${session.dayOffset ? '내일 밤 시에 이 문구들이 기다려요' : '지난 날의 내가 남긴 문구'}</p>`;
      past.slice(0, 6).forEach((l) => {
        html += `<div class="letter-item">
          <div class="li-head"><span>${letterDateLabel(l.date, base)}</span>${l.demo ? '<span class="demo-tag">예시</span>' : ''}</div>
          <div class="li-text">${escapeHtml(l.text)}</div>
        </div>`;
      });
    }
    if (!html) {
      html = `<div class="letter-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="#b7a4d4" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="m4 8 8 6 8-6"/></svg>
        <span>아직 남긴 문구가 없어요. 오늘의 나에게 첫마디를 건네 보세요.</span></div>`;
    }
    $('#lettersList').innerHTML = html;

    $('#previewLabel').textContent = session.dayOffset ? `· ${base.getMonth() + 1}월 ${base.getDate()}일 밤` : '';
    $('#previewBadge').hidden = !session.dayOffset;
    $('#previewReset').hidden = !session.dayOffset;
    $('#brandSub').textContent = session.dayOffset ? '내일 밤을 미리 보는 중' : `${NAME} 님의 포근한 밤`;
  }

  $('#letterSave').addEventListener('click', () => {
    const text = $('#letterInput').value.trim();
    if (!text) { toast('오늘의 나에게 한마디를 적어 주세요'); $('#letterInput').focus(); return; }
    const key = dkey(today());
    const found = state.letters.find((l) => l.date === key);
    if (found) { found.text = text; delete found.demo; }
    else state.letters.push({ date: key, text });
    save();
    renderLetters();
    toast('오늘의 문구를 담았어요 ✉');
  });

  $('#letterInput').addEventListener('input', () => {
    const on = $('#letterInput').value.trim().length > 0;
    $('#deskScene').classList.toggle('is-writing', on || document.activeElement === $('#letterInput'));
  });
  $('#letterInput').addEventListener('focus', () => $('#deskScene').classList.add('is-writing'));
  $('#letterInput').addEventListener('blur', () => {
    if (!$('#letterInput').value.trim()) $('#deskScene').classList.remove('is-writing');
  });

  $('#dayPreviewToggle').addEventListener('change', (e) => {
    session.dayOffset = e.target.checked ? 1 : 0;
    renderSleep();
  });
  $('#previewReset').addEventListener('click', () => {
    session.dayOffset = 0;
    $('#dayPreviewToggle').checked = false;
    renderSleep();
  });

  /* ---------- 사운드 ---------- */
  const SOUND_LABEL = { rain: '빗소리', fire: '모닥불', lullaby: '자장가' };
  let currentSound = null;

  const AMBIENT = { poem: 1, forest: 1, sea: 1 };
  let heldSleepSound = null;      // 배경음(시·산책) 때문에 잠시 멈춰 둔 잠자리 사운드

  function holdSleepSound() {
    if (audio.current && !AMBIENT[audio.current]) heldSleepSound = currentSound;
  }
  function releaseSleepSound() {
    const held = heldSleepSound;
    heldSleepSound = null;
    if (held) audio.play(held).then(() => syncSoundUI());
  }

  function syncSoundUI() {
    $$('.sound-chip').forEach((c) => c.classList.toggle('active', c.dataset.sound === currentSound));
    const playing = !!audio.current && !AMBIENT[audio.current];
    $('#playBtn').classList.toggle('is-playing', playing);
    $('#playBtn').setAttribute('aria-label', playing ? '정지' : '재생');
    $('#nowPlaying').textContent = playing ? `${SOUND_LABEL[currentSound]} 재생 중` : (currentSound ? '멈춤' : '꺼져 있어요');
  }

  $$('.sound-chip').forEach((chip) => {
    chip.addEventListener('click', async () => {
      const type = chip.dataset.sound;
      if (currentSound === type && audio.current) {
        audio.stop(); currentSound = type; syncSoundUI(); return;
      }
      currentSound = type;
      await audio.play(type);
      syncSoundUI();
    });
  });
  $('#playBtn').addEventListener('click', async () => {
    if (audio.current) { audio.stop(); syncSoundUI(); return; }
    if (!currentSound) currentSound = 'rain';
    await audio.play(currentSound);
    syncSoundUI();
  });
  $('#volume').addEventListener('input', (e) => {
    audio.setVolume(Number(e.target.value) / 100);
    state.sound.volume = Number(e.target.value) / 100;
    save();
  });

  function renderSleep() {
    renderLetters();
    syncLights();
    syncSoundUI();
  }

  /* ================= 밤하늘 시 오프닝 ================= */
  function buildPoemLines() {
    const d = today();
    const key = dkey(d);
    const poem = window.MoonData.quoteOf(d);
    session.poem.source = poem.source || '';
    const mine = state.letters
      .filter((l) => l.date < key)
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 4);
    const seq = [];
    poem.lines.forEach((line, i) => {
      seq.push({ type: 'poem', text: line });
      if (mine[i]) seq.push({ type: 'mine', text: mine[i].text, date: mine[i].date });
    });
    return seq;
  }

  function poemDateLabel(dateStr) {
    const base = today();
    const label = letterDateLabel(dateStr, base);
    return label === '오늘' ? '오늘의 나' : `${label}의 나`;
  }

  /* ---------- 밤 시 배경음 (첫 줄 탭에서 시작) ---------- */
  const poemBgm = { playing: false };

  function syncPoemBgmBtn() {
    const btn = $('#poemSoundBtn');
    if (!btn) return;
    const on = state.sound.poem !== false;
    btn.classList.toggle('is-off', !on);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기');
  }

  async function poemBgmStart() {
    if (state.sound.poem === false || poemBgm.playing) return;
    holdSleepSound();
    poemBgm.playing = true;
    await audio.play('poem');
    syncPoemBgmBtn();
    syncSoundUI();
  }

  function poemBgmStop(restore) {
    if (!poemBgm.playing) return;
    poemBgm.playing = false;
    if (audio.current === 'poem') audio.stop();
    if (restore) releaseSleepSound();
    syncPoemBgmBtn();
    syncSoundUI();
  }

  $('#poemSoundBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const on = state.sound.poem !== false;
    state.sound.poem = !on;
    save();
    if (on) poemBgmStop(false);
    else poemBgmStart();
    syncPoemBgmBtn();
  });

  function openPoem() {
    const key = dkey(today());
    session.poem.lines = buildPoemLines();
    session.poem.index = 0;
    session.poem.open = true;
    makeStars($('#poemStars'), 62, {});
    $('#poemLines').innerHTML = session.poem.lines.map((l, i) => l.type === 'mine'
      ? `<p class="poem-line mine" data-i="${i}"><span class="pl-date">${poemDateLabel(l.date)}</span>${escapeHtml(l.text)}</p>`
      : `<p class="poem-line" data-i="${i}">${escapeHtml(l.text)}</p>`).join('');
    $('#poemDots').innerHTML = session.poem.lines.map((_, i) => `<i data-d="${i}"></i>`).join('');
    $('#poemLines').insertAdjacentHTML('beforeend', session.poem.source
      ? `<p class="poem-credit" id="poemCredit">${escapeHtml(session.poem.source)}</p>` : '');
    $('#poemHint').textContent = '화면을 한 번씩 눌러 한 줄씩';
    $('#poemHint').hidden = false;
    $('#poemEnter').hidden = true;
    $('#poemSkip').hidden = false;
    $('#poemScreen').hidden = false;
    $('#poemScreen').scrollTop = 0;
    state.poemSeen[key] = true;
    save();
    syncPoemBgmBtn();
    if (state.sound.poem !== false && audio.ctx) poemBgmStart();
  }

  function revealPoemLine() {
    const lines = $$('.poem-line', $('#poemLines'));
    const n = session.poem.index;
    if (n >= lines.length) return false;
    lines[n].classList.add('is-on');
    const dot = $(`#poemDots i[data-d="${n}"]`);
    if (dot) dot.classList.add('on');
    session.poem.index = n + 1;
    if (session.poem.index >= lines.length) {
      const credit = $('#poemCredit');
      if (credit) requestAnimationFrame(() => credit.classList.add('is-on'));
      $('#poemHint').textContent = '';
      $('#poemHint').hidden = true;
      $('#poemEnter').hidden = false;
      $('#poemSkip').hidden = true;
    }
    return true;
  }

  function closePoem() {
    session.poem.open = false;
    $('#poemScreen').hidden = true;
    poemBgmStop(true);
  }

  $('#poemScreen').addEventListener('click', (e) => {
    if (e.target.closest('#poemEnter') || e.target.closest('#poemSkip') || e.target.closest('#poemSoundBtn')) return;
    if (!poemBgm.playing) poemBgmStart();      // 첫 탭 = 오디오 잠금 해제 + 배경음 시작
    revealPoemLine();
  });
  $('#poemEnter').addEventListener('click', (e) => {
    e.stopPropagation();
    closePoem();
    switchTab('sleep');
    toast('포근한 밤이 기다리고 있어요');
  });
  $('#poemSkip').addEventListener('click', (e) => {
    e.stopPropagation();
    closePoem();
  });
  $('#poemOpenBtn').addEventListener('click', () => openPoem());

  /* ================= 세 끼 식단 ================= */
  function slotMeals(slot) {
    const key = dkey(today());
    return state.meals.filter((m) => m.date === key && m.slot === slot);
  }
  function dayMeals() {
    const key = dkey(today());
    return state.meals.filter((m) => m.date === key);
  }
  function allSlotsFilled() {
    return ['breakfast', 'lunch', 'dinner'].every((s) => slotMeals(s).length > 0);
  }

  const MEAL_LABEL = { breakfast: '아침', lunch: '점심', dinner: '저녁' };

  function buildMenuChips() {
    $('#menuChips').innerHTML = window.MoonData.foods
      .map((f) => `<button class="menu-chip" data-id="${f.id}">${f.emoji} ${f.short}</button>`).join('');
    $$('.menu-chip').forEach((c) => c.addEventListener('click', () => {
      const food = window.MoonData.foods.find((f) => f.id === c.dataset.id);
      if (food) addMealFood(food);
    }));
  }

  function addMealFood(food) {
    const d = new Date();
    state.meals.push({
      date: dkey(today()), slot: session.mealSlot, at: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      id: food.id, name: food.name, emoji: food.emoji, kcal: food.kcal,
      carb: food.carb, protein: food.protein, fat: food.fat,
      sodium: food.sodium, sugar: food.sugar, satfat: food.satfat, fiber: food.fiber
    });
    save();
    renderDiet();
    toast(`${MEAL_LABEL[session.mealSlot]}에 ${food.short}을 담았어요`);
    maybeAutoAnalysis();
  }

  function removeMealEntry(idx) {
    const d = dkey(today());
    const todays = state.meals.filter((m) => m.date === d);
    const target = todays[idx];
    if (!target) return;
    const at = state.meals.indexOf(target);
    state.meals.splice(at, 1);
    save();
    renderDiet();
  }

  function matchFood(text) {
    const t = String(text).replace(/\s+/g, '');
    return window.MoonData.foods.find((f) => {
      const name = f.name.replace(/\s+/g, '');
      return t.includes(name) || f.keys.some((k) => t.includes(k.replace(/\s+/g, '')));
    });
  }

  function renderMealTabs() {
    $$('.meal-tab').forEach((t) => {
      const slot = t.dataset.slot;
      t.classList.toggle('is-active', slot === session.mealSlot);
      t.classList.toggle('is-filled', slotMeals(slot).length > 0);
    });
    const filled = ['breakfast', 'lunch', 'dinner'].filter((s) => slotMeals(s).length > 0).length;
    $$('#mpDots i').forEach((d, i) => d.classList.toggle('on', i < filled));
    $('#mpText').textContent = `${filled} / 3`;
    const ready = filled === 3;
    const btn = $('#summaryBtn');
    btn.disabled = !ready;
    btn.classList.toggle('is-ready', ready);
    btn.textContent = ready ? '오늘의 식단 종합 분석 보기' : '세 끼를 모두 담으면 종합 분석이 열려요';
  }

  function renderMealPanel() {
    const items = slotMeals(session.mealSlot);
    const photo = session.photos[session.mealSlot];
    $('#mealPhotoPreview').hidden = !photo;
    $('#mealPhotoBtn').hidden = !!photo;
    if (photo) $('#mealPhotoImg').src = photo;

    if (!items.length) {
      $('#mealSlotSummary').textContent = '아직 담은 메뉴가 없어요';
      $('#mealItems').innerHTML = '<li class="mi-empty">아래에서 메뉴를 고르거나 직접 적어 주세요.</li>';
      return;
    }
    const total = items.reduce((s, m) => s + m.kcal, 0);
    $('#mealSlotSummary').textContent = `${MEAL_LABEL[session.mealSlot]} · ${items.length}가지 · ${total.toLocaleString()} kcal`;
    $('#mealItems').innerHTML = items.map((m, i) => `
      <li>
        <span class="mi-emoji">${m.emoji}</span>
        <span class="mi-main"><strong>${escapeHtml(m.name)}</strong>
          <span>탄 ${m.carb}g · 단 ${m.protein}g · 지 ${m.fat}g</span></span>
        <span class="mi-kcal">${m.kcal} kcal</span>
        <button class="mi-del" data-i="${i}" aria-label="${escapeHtml(m.name)} 빼기">×</button>
      </li>`).join('');
    $$('.mi-del').forEach((b) => b.addEventListener('click', () => removeMealEntry(Number(b.dataset.i))));
  }

  function renderDiet() {
    renderMealTabs();
    renderMealPanel();
  }

  $$('.meal-tab').forEach((t) => t.addEventListener('click', () => {
    session.mealSlot = t.dataset.slot;
    renderDiet();
  }));

  $('#menuAddBtn').addEventListener('click', () => {
    const text = $('#menuInput').value.trim();
    if (!text) { toast('먹은 메뉴를 적어 주세요'); return; }
    const food = matchFood(text);
    if (!food) { toast('아래 메뉴에서 골라 주시면 더 잘 계산할 수 있어요'); return; }
    addMealFood(food);
    $('#menuInput').value = '';
  });
  $('#menuInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#menuAddBtn').click(); });

  $('#mealPhotoBtn').addEventListener('click', () => $('#photoInput').click());
  $('#photoChange').addEventListener('click', () => $('#photoInput').click());
  $('#photoInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      session.photos[session.mealSlot] = reader.result;
      renderMealPanel();
      toast(`${MEAL_LABEL[session.mealSlot]} 사진을 담았어요`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  /* ---------- 종합 분석 ---------- */
  const REF = { kcal: 2400, sodium: 2000, sugar: 50, satfat: 15 };

  function gradeOf(value, ref) {
    const r = value / ref;
    if (r <= 0.6) return ['good', '적정'];
    if (r <= 1.0) return ['mid', '조금 높음'];
    return ['high', '높음'];
  }

  function renderAnalysis() {
    const items = dayMeals();
    const t = items.reduce((a, m) => ({
      kcal: a.kcal + m.kcal, carb: a.carb + m.carb, protein: a.protein + m.protein, fat: a.fat + m.fat,
      sodium: a.sodium + m.sodium, sugar: a.sugar + m.sugar, satfat: a.satfat + m.satfat, fiber: a.fiber + m.fiber
    }), { kcal: 0, carb: 0, protein: 0, fat: 0, sodium: 0, sugar: 0, satfat: 0, fiber: 0 });

    $('#anKcal').textContent = t.kcal.toLocaleString();
    const C = 2 * Math.PI * 41;
    const ring = $('#anRing');
    ring.style.strokeDasharray = C;
    ring.style.strokeDashoffset = C * (1 - Math.min(t.kcal / REF.kcal, 1));

    const cCal = t.carb * 4, pCal = t.protein * 4, fCal = t.fat * 9;
    const tot = Math.max(cCal + pCal + fCal, 1);
    const pC = Math.round(cCal / tot * 100), pP = Math.round(pCal / tot * 100), pF = 100 - pC - pP;
    $('#anBarCarb').style.width = `${pC}%`;
    $('#anBarProt').style.width = `${pP}%`;
    $('#anBarFat').style.width = `${pF}%`;
    $('#anMacroNote').textContent = pP < 15 ? '단백질이 조금 부족해요'
      : (pC > 65 ? '탄수화물이 조금 많아요'
        : (pF > 40 ? '지방이 조금 많아요' : '고르게 잘 채웠어요'));
    $('#anCarb').textContent = `${pC}%`;
    $('#anProt').textContent = `${pP}%`;
    $('#anFat').textContent = `${pF}%`;

    $('#anMealList').innerHTML = ['breakfast', 'lunch', 'dinner'].map((s) => {
      const list = items.filter((m) => m.slot === s);
      const names = list.map((m) => m.name).join(', ');
      const kcal = list.reduce((a, m) => a + m.kcal, 0);
      return `<div class="an-meal-row"><span class="an-mt">${MEAL_LABEL[s]}</span>
        <span class="an-mn">${escapeHtml(names || '-')}</span><span class="an-mk">${kcal}</span></div>`;
    }).join('');

    const sNa = gradeOf(t.sodium, REF.sodium);
    const sSu = gradeOf(t.sugar, REF.sugar);
    const sSa = gradeOf(t.satfat, REF.satfat);
    $('#anStats').innerHTML = `
      <div class="an-stat ${sNa[0]}"><span>나트륨</span><b>${t.sodium.toLocaleString()}<small>mg</small></b><em>${sNa[1]} · ${Math.round(t.sodium / REF.sodium * 100)}%</em></div>
      <div class="an-stat ${sSu[0]}"><span>당류</span><b>${t.sugar}<small>g</small></b><em>${sSu[1]} · ${Math.round(t.sugar / REF.sugar * 100)}%</em></div>
      <div class="an-stat ${sSa[0]}"><span>포화지방</span><b>${t.satfat}<small>g</small></b><em>${sSa[1]} · ${Math.round(t.satfat / REF.satfat * 100)}%</em></div>`;

    const advice = [];
    if (pP < 15) advice.push(`단백질이 하루 열량의 ${pP}%로 조금 부족해요. 다음 끼니에 달걀이나 두부, 생선을 한 가지 더해 보세요.`);
    else if (pP > 30) advice.push(`단백질이 ${pP}%로 넉넉해요. 오늘처럼 근육을 잘 챙긴 날은 물을 조금 더 마셔 주세요.`);
    else advice.push(`단백질이 ${pP}%로 고르게 들어갔어요. 몸의 재료를 잘 채운 하루예요.`);

    if (pC > 65) advice.push(`탄수화물이 ${pC}%로 높은 편이에요. 내일은 밥을 반 공기로 줄이고 채소 반찬을 먼저 드셔 보세요.`);
    else if (pC < 40) advice.push(`탄수화물이 ${pC}%로 적어요. 잠들기 전 너무 배가 고프면 바나나 반 개나 따뜻한 우유 한 잔이 좋아요.`);
    else advice.push(`탄수화물 ${pC}%로 무리 없는 하루였어요. 뇌가 밤에 편히 쉬려면 이 정도가 알맞아요.`);

    if (sNa[0] === 'high') advice.push(`나트륨이 ${Math.round(t.sodium / REF.sodium * 100)}%로 높아요. 국물은 반만, 다음 날은 물을 자주 마셔 붓기를 풀어 주세요.`);
    else if (sSu[0] === 'high') advice.push(`당류가 ${t.sugar}g으로 높아요. 밤에 단 생각이 나면 따뜻한 차나 우유로 달래 보세요.`);
    else if (sSa[0] === 'high') advice.push(`포화지방이 ${t.satfat}g으로 높아요. 내일 한 끼는 생선이나 두부처럼 담백하게 골라 보세요.`);
    else advice.push('나트륨·당류·포화지방 모두 무난한 편이에요. 오늘 식탁은 몸에 부담이 적었어요.');

    advice.push(`몸에 고르게 채운 날은 마음도 덜 흔들려요. ${NAME} 님이 세 끼를 하나하나 챙긴 것, 그 자체로 오늘을 잘 돌본 거예요.`);
    $('#anAdvice').innerHTML = advice.map((a) => `<li>${a}</li>`).join('');
  }

  function openAnalysis() {
    if (!allSlotsFilled()) { toast('아침·점심·저녁을 모두 담으면 열려요'); return; }
    renderAnalysis();
    $('#analysisModal').hidden = false;
    $('#analysisModal').classList.remove('closing');
    state.analysisSeen[dkey(today())] = true;
    save();
  }
  function closeAnalysis() { $('#analysisModal').hidden = true; }

  function maybeAutoAnalysis() {
    const key = dkey(today());
    if (!allSlotsFilled() || state.analysisSeen[key]) return;
    setTimeout(() => { if (!state.analysisSeen[key]) openAnalysis(); }, 520);
  }

  $('#summaryBtn').addEventListener('click', openAnalysis);
  $('#anClose').addEventListener('click', closeAnalysis);
  $('#anBackdrop').addEventListener('click', closeAnalysis);
  $('#anDone').addEventListener('click', closeAnalysis);

  /* ================= 기분 ================= */
  function renderMoodGrid() {
    const key = dkey(today());
    const rec = state.moods.find((m) => m.date === key);
    session.moodDraft = rec ? rec.mood : session.moodDraft;
    if (rec && document.activeElement !== $('#moodMemo')) $('#moodMemo').value = rec.memo || '';
    $('#moodGrid').innerHTML = window.MoonData.moodOptions.map((m) =>
      `<button class="mood-btn${session.moodDraft === m.id ? ' active' : ''}" data-mood="${m.id}">
        ${window.MoonChar.face(m.id, { size: 40 })}<span>${m.label}</span></button>`).join('');
    $$('.mood-btn').forEach((b) => b.addEventListener('click', () => {
      session.moodDraft = b.dataset.mood;
      $$('.mood-btn').forEach((x) => x.classList.toggle('active', x.dataset.mood === session.moodDraft));
    }));
  }

  function renderMoodHistory() {
    const key = dkey(new Date());
    const rows = state.moods.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    if (!rows.length) {
      $('#moodHistory').innerHTML = '<li class="empty">아직 쌓인 마음이 없어요. 오늘부터 한 줄씩 남겨 보세요.</li>';
      return;
    }
    $('#moodHistory').innerHTML = rows.slice(0, 8).map((r) => {
      const m = window.MoonData.moodOptions.find((x) => x.id === r.mood) || { label: r.mood };
      const label = r.date === key ? '오늘' : letterDateLabel(r.date, new Date());
      return `<li>
        <div class="mh-face">${window.MoonChar.face(r.mood, { size: 36 })}</div>
        <div class="mh-main">
          <div class="mh-top"><strong>${m.label}</strong>${r.demo ? '<span class="demo-chip">예시</span>' : ''}<span class="mh-date">${label}</span></div>
          ${r.memo ? `<p class="mh-memo">${escapeHtml(r.memo)}</p>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  function renderMood() {
    renderMoodGrid();
    renderMoodHistory();
  }

  $('#moodSave').addEventListener('click', () => {
    if (!session.moodDraft) { toast('오늘 기분을 먼저 골라 주세요'); return; }
    const key = dkey(today());
    const memo = $('#moodMemo').value.trim();
    const found = state.moods.find((m) => m.date === key);
    if (found) { found.mood = session.moodDraft; found.memo = memo; delete found.demo; }
    else state.moods.push({ date: key, mood: session.moodDraft, memo });
    save();
    renderMoodHistory();
    toast('오늘의 마음을 담았어요');
  });

  /* ---------- 감정 쓰레기통 ---------- */
  const CRUMPLE_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 5 44 9 55 20 58 34 51 48 39 57 25 58 12 49 6 36 8 22 18 10Z" fill="#fffdf6" stroke="#e6dac4" stroke-width="1.2"/>
    <path d="M18 10 26 24 20 34 30 44 24 55M44 9 40 22 50 30 42 40 48 50M8 22 20 28 30 20 40 30 55 24" stroke="#e3d7c0" stroke-width="1.1" fill="none" opacity=".95"/>
    <path d="M22 16 26 28 16 33 24 42M36 12 34 24 42 32 36 46" stroke="#d9cbb2" stroke-width="1" fill="none" opacity=".85"/>
  </svg>`;

  const trash = { busy: false };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function trashNote(msg) {
    const el = $('#trashNote');
    el.hidden = false;
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(trash.noteTimer);
    trash.noteTimer = setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => { el.hidden = true; }, 600);
    }, 3600);
  }

  async function crumpleAndThrow() {
    if (trash.busy) return;
    const input = $('#trashInput');
    const text = input.value.trim();
    const paper = $('#trashPaper');
    if (!text) {
      paper.classList.remove('is-empty');
      void paper.offsetWidth;
      paper.classList.add('is-empty');
      trashNote('먼저 마음을 적어 주세요');
      return;
    }

    trash.busy = true;
    const bin = $('#trashBin');
    const pr = paper.getBoundingClientRect();
    const br = bin.getBoundingClientRect();
    const size = 64;
    const startLeft = pr.left + pr.width / 2 - size / 2;
    const startTop = pr.top + pr.height / 2 - size / 2;

    // 1) 구기기
    paper.classList.add('is-crumpling');
    audio.crumple();

    const ball = document.createElement('div');
    ball.className = 'paper-ball';
    ball.innerHTML = CRUMPLE_SVG;
    ball.style.left = `${startLeft}px`;
    ball.style.top = `${startTop}px`;
    document.body.appendChild(ball);
    ball.animate([
      { transform: 'scale(.35) rotate(-40deg)', opacity: 0 },
      { transform: 'scale(.92) rotate(10deg)', opacity: 1, offset: 0.55 },
      { transform: 'scale(.82) rotate(30deg)', opacity: 1 }
    ], { duration: 380, easing: 'cubic-bezier(.3, .8, .4, 1)', fill: 'forwards' });

    await wait(340);

    // 2) 포물선을 그리며 쓰레기통으로
    const targetLeft = br.left + br.width / 2 - size / 2;
    const targetTop = br.top + br.height * 0.26;
    const dx = targetLeft - startLeft;
    const dy = targetTop - startTop;
    const arc = Math.min(150, Math.abs(dx) * 0.3 + Math.abs(dy) * 0.25 + 40);

    const flight = ball.animate([
      { transform: 'translate(0px, 0px) scale(.82) rotate(30deg)', offset: 0 },
      { transform: `translate(${dx * 0.55}px, ${dy - arc}px) scale(.72) rotate(-120deg)`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.4) rotate(-250deg)`, offset: 1 }
    ], { duration: 760, easing: 'cubic-bezier(.32, .02, .5, 1)', fill: 'forwards' });
    try { await flight.finished; } catch (e) { await wait(760); }

    // 3) 뚜껑이 열렸다 닫히고 살짝 흔들림
    bin.classList.add('is-open');
    audio.binHit();
    ball.remove();
    bin.dataset.thrown = String(Number(bin.dataset.thrown || 0) + 1);
    await wait(240);
    bin.classList.remove('is-open');
    bin.classList.add('is-wobble');
    await wait(620);
    bin.classList.remove('is-wobble');

    // 4) 종이는 사라지고 안내 한 줄 (저장하지 않음)
    input.value = '';
    paper.classList.remove('is-crumpling');
    trashNote('이제 이 마음은 여기 버리고 가볍게 가요');
    trash.busy = false;
  }

  $('#trashBtn').addEventListener('click', crumpleAndThrow);

  /* ---------- 수고했다 말하기 (음성 / 버튼) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  function todayMood() {
    const rec = state.moods.find((m) => m.date === dkey(today()));
    return (rec && rec.mood) || session.moodDraft || 'none';
  }

  function setComfortMode(mode) {
    session.voice.lastMode = mode;
    $$('.cm-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.mode === mode));
    $('#paneVoice').hidden = mode !== 'voice';
    $('#paneButton').hidden = mode !== 'button';
  }

  function renderComfortChar(happy) {
    $('#comfortChar').innerHTML = window.MoonChar.render(charOpts({ mood: happy ? 'happy' : 'awake', prop: 'none', halo: true }));
  }

  function openComfort() {
    const key = dkey(today());
    const mood = todayMood();
    void key;
    const data = window.MoonData.comfort[mood] || window.MoonData.comfort.none;
    $('#comfortTitle').textContent = `수고했어요, ${NAME} 님`;
    $('#comfortReply').hidden = true;
    $('#crSaid').textContent = '';
    $('#crLines').innerHTML = '';
    $('#voiceText').textContent = '';
    $('#voiceHint').textContent = '"오늘도 수고했어" 처럼 나에게 한마디 해 주세요.';
    $('#voiceHint').classList.remove('warn');
    $('#voiceWave').classList.remove('is-live');
    $('#micBtn').classList.remove('is-live');
    $('#micBtnText').textContent = SR ? '마이크를 눌러 말해 보세요' : '이 브라우저는 음성인식을 못 해요';
    session.voice.lastText = '';
    session.voice.replied = false;
    session.voice.patText = '오늘도 수고했어';
    clearTimeout(session.voice.watchdog);
    const patLabel = $('#patBtn strong');
    if (patLabel) patLabel.textContent = '오늘도 수고했어';
    $$('.pat-chip').forEach((x) => x.classList.toggle('is-active', x.dataset.text === '오늘도 수고했어'));
    setComfortMode(SR ? 'voice' : 'button');
    renderComfortChar(false);
    let stars = '';
    for (let i = 0; i < 10; i++) {
      stars += `<i style="left:${8 + Math.random() * 84}%;top:${6 + Math.random() * 45}%;animation-delay:${(Math.random() * 3).toFixed(1)}s;opacity:${(0.3 + Math.random() * 0.5).toFixed(2)}"></i>`;
    }
    $('#comfortStars').innerHTML = stars;
    $('#comfortModal').hidden = false;
    $('#comfortModal').classList.remove('closing');
    window.__lastComfortLines = data;
  }

  function closeComfort() {
    stopListening();
    $('#comfortModal').hidden = true;
    const sheet = document.querySelector('.comfort-sheet');
    if (sheet) sheet.classList.remove('patting');
  }

  function saveComfort(text, source) {
    const d = new Date();
    state.comforts.push({ date: dkey(today()), at: `${pad(d.getHours())}:${pad(d.getMinutes())}`, text, source });
    if (state.comforts.length > 30) state.comforts = state.comforts.slice(-30);
    save();
  }

  function comfortReply(text, source) {
    session.voice.replied = true;
    clearTimeout(session.voice.fbTimer);
    const mood = todayMood();
    const base = window.MoonData.comfort[mood] || window.MoonData.comfort.none;
    $('#comfortReply').hidden = false;
    $('#crLabel').textContent = source === 'voice' ? '내 목소리로 남긴 말' : '내가 눌러서 남긴 말';
    $('#crSaid').textContent = text;
    $('#crLines').innerHTML = [
      '그렇게 나에게 말해 주는 것, 오늘 하루를 다정하게 닫는 일이에요.',
      base[1],
      base[2]
    ].map((l) => `<p>${l}</p>`).join('');
    renderComfortChar(true);
    $('#paneVoice').hidden = true;
    $('#paneButton').hidden = true;
    $$('.cm-btn').forEach((b) => b.classList.remove('is-active'));
    const sheet = $('.comfort-sheet');
    sheet.scrollTop = sheet.scrollHeight;
    sheet.classList.add('patting');
    setTimeout(() => sheet.classList.remove('patting'), 1500);
    saveComfort(text, source);
    toast('이 말은 오늘 산책에도 따라와요');
  }

  function fallbackToButton(msg) {
    $('#voiceHint').textContent = msg;
    $('#voiceHint').classList.add('warn');
    $('#micBtnText').textContent = '버튼으로 말하기로 바꿨어요';
    clearTimeout(session.voice.fbTimer);
    session.voice.fbTimer = setTimeout(() => {
      if (!$('#comfortReply').hidden) return;
      setComfortMode('button');
    }, 700);
  }

  function stopListening() {
    if (session.voice.rec) {
      try { session.voice.rec.stop(); } catch (e) {}
      session.voice.rec = null;
    }
    session.voice.listening = false;
    $('#voiceWave').classList.remove('is-live');
    $('#micBtn').classList.remove('is-live');
    if (SR) $('#micBtnText').textContent = '마이크를 눌러 말해 보세요';
  }

  function startListening() {
    if (session.voice.listening) { stopListening(); return; }
    if (!SR) {
      $('#voiceHint').textContent = '이 브라우저에서는 음성인식을 쓸 수 없어요. 버튼으로 마음을 전해 주세요.';
      $('#voiceHint').classList.add('warn');
      setComfortMode('button');
      return;
    }
    let rec;
    try {
      rec = new SR();
    } catch (e) {
      fallbackToButton('마이크를 열 수 없어요. 버튼으로 말해 볼까요?');
      return;
    }
    rec.lang = 'ko-KR';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    session.voice.rec = rec;
    session.voice.replied = false;
    session.voice.lastText = '';

    rec.onstart = () => {
      session.voice.listening = true;
      $('#voiceWave').classList.add('is-live');
      $('#micBtn').classList.add('is-live');
      $('#micBtnText').textContent = '듣고 있어요… 말해 주세요';
      $('#voiceHint').textContent = '다 말하고 잠시 기다리면 글로 적어 드려요.';
      $('#voiceHint').classList.remove('warn');
      $('#voiceText').textContent = '';
    };
    rec.onresult = (ev) => {
      let interim = '', final = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      const text = (final || interim).trim();
      if (text) $('#voiceText').textContent = text;
      if (final.trim()) {
        session.voice.lastText = final.trim();
      }
    };
    rec.onerror = (ev) => {
      const code = ev && ev.error;
      const map = {
        'not-allowed': '마이크 사용을 허락하지 않아서 들을 수 없어요.',
        'service-not-allowed': '마이크 사용이 막혀 있어요.',
        'no-speech': '목소리가 잘 안 들렸어요. 조금 더 가까이서 말해 볼까요?',
        'audio-capture': '마이크를 찾지 못했어요.',
        network: '음성인식 서버에 닿지 못했어요.'
      };
      fallbackToButton(`${map[code] || '음성인식을 쓰기 어려워요.'} 버튼으로 말해도 똑같이 따뜻하게 받아 줄게요.`);
    };
    rec.onend = () => {
      if (session.voice.rec !== rec) return;      // 이미 새 시도로 넘어감
      session.voice.rec = null;
      session.voice.listening = false;
      $('#voiceWave').classList.remove('is-live');
      $('#micBtn').classList.remove('is-live');
      $('#micBtnText').textContent = '다시 마이크 눌러 말하기';
      const said = session.voice.lastText || $('#voiceText').textContent.trim();
      if (said && !session.voice.replied && !$('#paneVoice').hidden) comfortReply(said, 'voice');
      else if (!said && !$('#paneVoice').hidden) {
        $('#voiceHint').textContent = '아직 들은 말이 없어요. 다시 눌러 말하거나 버튼으로 전해 주세요.';
      }
    };
    try {
      rec.start();
      // start 이벤트가 오지 않는 환경도 있어, 누른 즉시 듣는 중으로 보여 준다
      session.voice.listening = true;
      $('#voiceWave').classList.add('is-live');
      $('#micBtn').classList.add('is-live');
      $('#micBtnText').textContent = '듣고 있어요… 말해 주세요';
      clearTimeout(session.voice.watchdog);
      session.voice.watchdog = setTimeout(() => {
        if (session.voice.rec !== rec || session.voice.replied) return;
        if (session.voice.lastText) return;
        try { rec.stop(); } catch (e) {}
        session.voice.rec = null;
        session.voice.listening = false;
        $('#voiceWave').classList.remove('is-live');
        $('#micBtn').classList.remove('is-live');
        fallbackToButton('마이크가 목소리를 듣지 못했어요. 버튼으로 말해도 똑같이 따뜻하게 받아 줄게요.');
      }, 5000);
    } catch (e) {
      fallbackToButton('마이크를 시작하지 못했어요. 버튼으로 말해 볼까요?');
    }
  }

  $('#micBtn').addEventListener('click', startListening);
  $$('.cm-btn').forEach((b) => b.addEventListener('click', () => {
    stopListening();
    session.voice.replied = true;
    $('#comfortReply').hidden = true;
    setComfortMode(b.dataset.mode);
  }));

  $$('.pat-chip').forEach((c) => c.addEventListener('click', () => {
    session.voice.patText = c.dataset.text;
    $$('.pat-chip').forEach((x) => x.classList.toggle('is-active', x === c));
    const label = $('#patBtn strong');
    if (label) label.textContent = c.dataset.text;
    comfortReply(c.dataset.text, 'button');
  }));

  let patHeld = false, patTimer = null;
  const patBtn = $('#patBtn');
  patBtn.addEventListener('pointerdown', () => {
    patHeld = false;
    patTimer = setTimeout(() => { patHeld = true; comfortReply(session.voice.patText || '오늘도 수고했어', 'button'); }, 650);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => {
    patBtn.addEventListener(ev, () => clearTimeout(patTimer));
  });
  patBtn.addEventListener('click', () => {
    if (patHeld) { patHeld = false; return; }
    comfortReply(session.voice.patText || '오늘도 수고했어', 'button');
  });

  $('#comfortBtn').addEventListener('click', openComfort);
  $('#comfortClose').addEventListener('click', closeComfort);
  $('#comfortClose2').addEventListener('click', closeComfort);
  $('#comfortBackdrop').addEventListener('click', closeComfort);
  $('#comfortAgain').addEventListener('click', () => {
    session.voice.replied = false;
    $('#comfortReply').hidden = true;
    renderComfortChar(false);
    setComfortMode(session.voice.lastMode || (SR ? 'voice' : 'button'));
  });

  /* ================= 산책 ================= */
  const TREE_SVG = (tone) => `
    <svg viewBox="0 0 84 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <rect x="38" y="104" width="8" height="52" rx="4" fill="#4c3f57"/>
      <circle cx="42" cy="78" r="30" fill="${tone[0]}"/>
      <circle cx="24" cy="94" r="20" fill="${tone[1]}"/>
      <circle cx="60" cy="96" r="18" fill="${tone[1]}"/>
      <circle cx="42" cy="58" r="20" fill="${tone[2]}"/>
      <circle cx="34" cy="70" r="2" fill="#fff3d6" opacity=".55"/>
      <circle cx="52" cy="84" r="1.6" fill="#fff3d6" opacity=".45"/>
    </svg>`;

  function buildWalk() {
    makeStars($('#walkStars'), 46, { height: 70, big: true });
    const tones = [
      ['#5a5188', '#4c4478', '#69609c'],
      ['#4e6982', '#415a70', '#5d7a90'],
      ['#64528c', '#523f78', '#75639f'],
      ['#4f6f79', '#42606a', '#5f828b']
    ];
    let half = '';
    for (let i = 0; i < 9; i++) {
      const t = tones[i % tones.length];
      const h = 104 + ((i * 29) % 38);
      half += `<div class="tree" style="--h:${h}px;height:${h}px">${TREE_SVG(t)}<span class="lantern" style="animation-delay:${(i * 0.6).toFixed(1)}s"></span></div>`;
    }
    $('#treeRow').innerHTML = `<div class="tree-half">${half}</div><div class="tree-half">${half}</div>`;
    let ff = '';
    for (let i = 0; i < 9; i++) {
      ff += `<i style="left:${8 + Math.random() * 82}%;top:${45 + Math.random() * 35}%;animation-delay:${(Math.random() * 8).toFixed(1)}s;animation-duration:${(7 + Math.random() * 6).toFixed(1)}s"></i>`;
    }
    $('#fireflies').innerHTML = ff;

    let shimmer = '';
    for (let i = 0; i < 10; i++) {
      const w = 16 + i * 5 + ((i * 13) % 11);
      const jitter = ((i * 7) % 5) - 2;
      shimmer += `<i style="top:${(i * 6.4 + 2 + (i % 3)).toFixed(1)}%;left:${75 + jitter * 0.8}%;width:${w}px;animation-delay:${(i * 0.47).toFixed(2)}s;opacity:${(0.16 + Math.min(i, 5) * 0.07).toFixed(2)}"></i>`;
    }
    $('#seaShimmer').innerHTML = shimmer;

    let fp = '';
    for (let i = 0; i < 7; i++) {
      fp += `<i style="left:${12 + i * 12}%;opacity:${(0.35 + (i % 3) * 0.15).toFixed(2)}"></i>`;
    }
    $('#footprints').innerHTML = fp;
  }

  function setWalkTheme(theme) {
    state.walkTheme = theme;
    save();
    $('#walkScene').dataset.theme = theme;
    $$('.wt-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.theme === theme));
    renderWalkChar();
    if (session.walk.running) startBubbleLoop();
    if (session.walk.running) walkBgmStart();   // 숲길 ↔ 밤바다 소리 전환
  }
  $$('.wt-btn').forEach((b) => b.addEventListener('click', () => setWalkTheme(b.dataset.theme)));

  function fmtTime(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${pad(m)}:${pad(s)}`;
  }

  function walkTick() {
    const elapsed = Math.floor((Date.now() - session.walk.start) / 1000);
    session.walk.elapsed = elapsed;
    session.walk.steps = Math.round(elapsed * 1.8);
    const baseSteps = state.walk.date === dkey(new Date()) ? state.walk.steps : 0;
    const total = baseSteps + session.walk.steps;
    $('#walkTime').textContent = fmtTime(elapsed);
    $('#walkSteps').textContent = total.toLocaleString();
    $('#walkDist').innerHTML = `${(total * 0.7 / 1000).toFixed(1)}<em>km</em>`;
  }

  let bubbleTimer;
  function showBubble(item) {
    const b = $('#walkBubble');
    const text = typeof item === 'string' ? item : item.text;
    const mine = typeof item === 'object' && item.mine;
    $('#walkBubbleText').textContent = text;
    const tag = $('#bubbleTag');
    if (tag) tag.hidden = !mine;
    b.dataset.kind = mine ? 'mine' : 'default';
    b.classList.toggle('is-mine', !!mine);
    b.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => b.classList.remove('show'), mine ? 6400 : 5200);
  }

  /* 내가 음성/버튼으로 남긴 말 → 산책 말풍선 (최근 것 우선, 기본 멘트와 번갈아) */
  function myComfortPhrases() {
    const seen = new Set();
    const out = [];
    state.comforts.slice().reverse().forEach((c) => {
      const t = (c.text || '').trim();
      if (!t || seen.has(t)) return;
      seen.add(t);
      out.push(t);
    });
    return out.slice(0, 5);
  }

  function bubbleQueue() {
    const mine = myComfortPhrases();
    const base = state.walkTheme === 'sea' ? window.MoonData.walkBubblesSea : window.MoonData.walkBubbles;
    const out = [];
    const n = Math.max(mine.length, 3);
    for (let i = 0; i < n; i++) {
      if (mine[i]) out.push({ text: mine[i], mine: true });
      out.push({ text: base[i % base.length], mine: false });
    }
    return out;
  }

  let bubbleLoop;
  let bubbleIdx = 0;
  function startBubbleLoop() {
    clearInterval(bubbleLoop);
    bubbleIdx = 1;
    const q = bubbleQueue();
    bubbleLoop = setInterval(() => {
      if (!session.walk.running) return;
      if (session.cry.state !== 'idle') return;
      const list = bubbleQueue();
      const item = list[bubbleIdx % list.length];
      bubbleIdx += 1;
      if (item) showBubble(item);
    }, 7200);
    void q;
  }

  /* ---------- 산책 배경음(숲·바다) + 발걸음 효과음 ---------- */
  const walkBgm = { type: null };
  let stepTimer = null;

  function syncWalkSoundBtns() {
    [['#walkSoundBtn', state.sound.walk !== false, '산책 소리'],
     ['#walkStepsBtn', state.sound.steps !== false, '발걸음 소리']].forEach(([sel, on, label]) => {
      const btn = $(sel);
      if (!btn) return;
      btn.classList.toggle('is-off', !on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', `${on ? label + ' 끄기' : label + ' 켜기'}`);
    });
  }

  async function walkBgmStart() {
    if (state.sound.walk === false || !session.walk.running) return;
    const type = state.walkTheme === 'sea' ? 'sea' : 'forest';
    if (audio.current === type) { walkBgm.type = type; return; }
    holdSleepSound();
    walkBgm.type = type;
    await audio.play(type);
    syncWalkSoundBtns();
    syncSoundUI();
  }

  function walkBgmHush() {          // 스피커 버튼으로 잠시 끔
    if (audio.current && AMBIENT[audio.current]) audio.stop();
    walkBgm.type = null;
    syncWalkSoundBtns();
    syncSoundUI();
  }

  function walkBgmStop() {          // 산책 종료·탭 이탈 — 잠자리 사운드 복귀
    if (audio.current && AMBIENT[audio.current]) audio.stop();
    walkBgm.type = null;
    releaseSleepSound();
    syncWalkSoundBtns();
    syncSoundUI();
  }

  function stepsAllowed() {
    return session.walk.running && session.cry.state === 'idle' && state.sound.steps !== false;
  }

  function startSteps() {
    if (stepTimer || !stepsAllowed()) return;
    const beat = () => {
      stepTimer = null;
      if (!stepsAllowed()) return;
      audio.step(state.walkTheme === 'sea' ? 'sand' : 'soil');
      stepTimer = setTimeout(beat, 560);
    };
    stepTimer = setTimeout(beat, 320);
  }

  function stopSteps() {
    if (stepTimer) clearTimeout(stepTimer);
    stepTimer = null;
  }

  $('#walkSoundBtn').addEventListener('click', () => {
    const on = state.sound.walk !== false;
    state.sound.walk = !on;
    save();
    if (on) walkBgmHush();
    else walkBgmStart();
    syncWalkSoundBtns();
  });

  $('#walkStepsBtn').addEventListener('click', () => {
    const on = state.sound.steps !== false;
    state.sound.steps = !on;
    save();
    if (on) stopSteps();
    else startSteps();
    syncWalkSoundBtns();
  });

  /* ---------- 희망빛 반짝이기 ---------- */
  function wishTwinkle() {
    const layer = $('#wishSparks');
    const n = Math.random() < 0.45 ? 1 : 2;        // 별 1~2개
    for (let i = 0; i < n; i += 1) {
      const star = document.createElement('span');
      star.className = 'wish-star';
      star.style.left = `${26 + Math.random() * 46}%`;
      star.style.top = `${10 + Math.random() * 22}%`;
      star.style.setProperty('--sz', `${28 + Math.random() * 18}px`);
      star.style.animationDelay = `${i * 0.32}s`;
      layer.appendChild(star);
      setTimeout(() => star.remove(), 3400);
    }
    if (state.sound.volume > 0) audio.chime();     // 음소거(볼륨 0)가 아니면 은은한 차임
  }

  $('#wishBtn').addEventListener('click', wishTwinkle);

  function startWalk() {
    session.walk.running = true;
    if (!session.walk.start) session.walk.start = Date.now() - session.walk.elapsed * 1000;
    $('#walkScene').dataset.walking = 'true';
    $('#walkToggle').classList.add('is-walking');
    $('#walkBtnText').textContent = '잠시 쉬기';
    $('#walkHint').textContent = '';
    session.walk.timer = setInterval(walkTick, 500);
    walkTick();
    const q = bubbleQueue();
    const mine = q.find((x) => x.mine);
    showBubble(mine || { text: (state.walkTheme === 'sea' ? window.MoonData.walkBubblesSea : window.MoonData.walkBubbles)[0], mine: false });
    startBubbleLoop();
    walkBgmStart();
    startSteps();
  }

  function stopWalk() {
    session.walk.running = false;
    clearInterval(session.walk.timer);
    clearInterval(bubbleLoop);
    $('#walkScene').dataset.walking = 'false';
    $('#walkToggle').classList.remove('is-walking');
    $('#walkBtnText').textContent = '다시 산책하기';
    if (state.walk.date !== dkey(new Date())) state.walk = { date: dkey(new Date()), steps: 0 };
    state.walk.steps += session.walk.steps;
    session.walk.start = 0;
    session.walk.steps = 0;
    session.walk.elapsed = 0;
    save();
    walkTick();
    showBubble('오늘 산책도 참 잘했어요');
    stopSteps();
    walkBgmStop();
  }

  $('#walkToggle').addEventListener('click', () => {
    if (session.walk.running) stopWalk();
    else startWalk();
  });

  /* ---------- 실컷 울어보기 ---------- */
  const CRY_MS = 6000;
  const CRY_NOTE = '마음껏 울어도 괜찮아요';
  const CRY_COMFORT = '오늘 정말 고생 많았어요.';

  function cryNote(html) {
    const el = $('#cryNote');
    if (!html) {
      el.classList.remove('show');
      el.hidden = true;
      el.innerHTML = '';
      return;
    }
    el.innerHTML = html;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('show'));
  }

  function hugSparkles(empty) {
    const el = $('#hugSparkles');
    if (empty) { el.innerHTML = ''; return; }
    let html = '';
    for (let i = 0; i < 9; i++) {
      html += `<i style="left:${24 + Math.random() * 52}%;bottom:${104 + Math.random() * 56}px;animation-delay:${(i * 0.11).toFixed(2)}s"></i>`;
    }
    el.innerHTML = html;
  }

  function clearCryTimers() {
    ['timer', 'wipeTimer', 'resetTimer'].forEach((k) => {
      if (session.cry[k]) { clearTimeout(session.cry[k]); session.cry[k] = null; }
    });
  }

  function setCryState(name) {
    session.cry.state = name;
    const scene = $('#walkScene');
    scene.dataset.crying = name;
    $('#cryBtn').hidden = false;
    if (name === 'idle') startSteps(); else stopSteps();
    $('#cryBtnText').textContent = name === 'crying' ? '다 울었어요'
      : name === 'comforted' ? '한 번 더 울어보기'
        : '실컷 울어보기';
    renderWalkChar();
  }

  function startCry() {
    clearCryTimers();
    $('#walkBubble').classList.remove('show');
    hugSparkles(true);
    setCryState('crying');
    cryNote(`${CRY_NOTE}<em>다 울 때까지 여기 있어 줄게요</em>`);
    session.cry.timer = setTimeout(finishCry, CRY_MS);
  }

  function finishCry() {
    if (session.cry.state !== 'crying') return;
    clearCryTimers();
    setCryState('wipe');
    cryNote('');
    session.cry.wipeTimer = setTimeout(() => {
      if (session.cry.state !== 'wipe') return;
      setCryState('comforted');
      hugSparkles(false);
      cryNote(`<strong>${CRY_COMFORT}</strong>`);
      session.cry.resetTimer = setTimeout(() => {
        if (session.cry.state === 'comforted') resetCry();
      }, 22000);
    }, 900);
  }

  function resetCry() {
    clearCryTimers();
    hugSparkles(true);
    cryNote('');
    setCryState('idle');
  }

  $('#cryBtn').addEventListener('click', () => {
    // 울고 있을 땐 같은 버튼이 '다 울었어요'가 되어 울음을 마무리한다
    if (session.cry.state === 'crying') { finishCry(); return; }
    startCry();
  });

  window.__cry = { startCry, finishCry, resetCry };

  function renderWalk() {
    const base = state.walk.date === dkey(new Date()) ? state.walk.steps : 0;
    $('#walkTime').textContent = fmtTime(session.walk.elapsed || 0);
    $('#walkSteps').textContent = (base + session.walk.steps).toLocaleString();
    $('#walkDist').innerHTML = `${((base + session.walk.steps) * 0.7 / 1000).toFixed(1)}<em>km</em>`;
    $('#walkScene').dataset.theme = state.walkTheme;
    $$('.wt-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.theme === state.walkTheme));
  }

  /* ================= 초기화 ================= */
  function init() {
    seedDemoIfNeeded();
    makeStars($('#skyStars'), 52, {});
    buildCustomizer();
    buildDeskScene();
    buildMenuChips();
    buildWalk();
    renderSleep();
    renderDiet();
    renderMood();
    renderWalk();
    refreshCharacters();

    $('#volume').value = Math.round(state.sound.volume * 100);
    audio.setVolume(state.sound.volume);
    syncPoemBgmBtn();
    syncWalkSoundBtns();
    $('#dayPreviewToggle').checked = false;

    if (!state.onboarded) openCustomizer('onboard');
    else {
      setTimeout(() => { if (state.onboarded && !state.poemSeen[dkey(new Date())]) openPoem(); }, 600);
      setTimeout(() => toast(`${NAME} 님, 오늘도 포근한 밤이에요`), 900);
    }

    window.__healing = {
      get state() { return state; },
      session,
      audio,
      switchTab,
      openCustomizer,
      openPoem,
      revealPoem: revealPoemLine,
      revealPoemAll: () => { let guard = 0; while (revealPoemLine() && guard++ < 40) {} },
      closePoem,
      poemLines: () => session.poem.lines,
      addFood: (id, slot) => {
        if (slot) session.mealSlot = slot;
        const f = window.MoonData.foods.find((x) => x.id === id);
        if (f) addMealFood(f);
      },
      openAnalysis,
      closeAnalysis,
      setMealSlot: (s) => { session.mealSlot = s; renderDiet(); },
      openComfort,
      closeComfort,
      simulateVoice: (text) => {
        session.voice.lastText = text;
        $('#voiceText').textContent = text;
        comfortReply(text, 'voice');
      },
      pat: (text) => comfortReply(text || '오늘도 수고했어', 'button'),
      myPhrases: myComfortPhrases,
      setWalkTheme,
      startWalk,
      stopWalk,
      startCry,
      finishCry,
      resetCry,
      cryState: () => session.cry.state,
      showBubble,
      bubbleQueue,
      render: { sleep: renderSleep, diet: renderDiet, mood: renderMood, walk: renderWalk },
      pet,
      toggleLights: () => { session.lightsOff = !session.lightsOff; syncLights(); },
      save
    };
  }

  document.addEventListener('DOMContentLoaded', init);
})();
