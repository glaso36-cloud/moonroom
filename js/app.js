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
    hairStyle: 'straight', hairColor: 'original', skin: 'original', eyes: 'awake',
    blush: true, outfit: 'bunny'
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
      // 예전 저장값 → v9 누끼 파츠 키로 옮겨 준다
      const OLD_OUTFIT = {
        boy:  { check: 'stripe', moon: 'moon', bear: 'bear', charcoal: 'cloud', star: 'cloud', mint: 'cloud', knit: 'bear', cloud: 'cloud' },
        girl: { bunny: 'bunny', cherry: 'cherry', lavender: 'star', charcoal: 'fruit', star: 'star', mint: 'fruit', knit: 'bunny', cloud: 'fruit' }
      };
      if (OLD_OUTFIT[c.gender] && OLD_OUTFIT[c.gender][c.outfit]) c.outfit = OLD_OUTFIT[c.gender][c.outfit];
      const OLD_GIRL_HAIR = { bob: 'bob', long: 'wavy', pony: 'bun', half: 'straight', wave: 'wavy', short: 'bob' };
      const OLD_BOY_HAIR = { shortcut: 'sleek', dandy: 'dandy', part: 'wave', perm: 'perm', wave: 'wave', sleek: 'sleek', dandy2: 'dandy' };
      if (c.gender === 'girl' && OLD_GIRL_HAIR[c.hairStyle]) c.hairStyle = OLD_GIRL_HAIR[c.hairStyle];
      if (c.gender === 'boy' && OLD_BOY_HAIR[c.hairStyle]) c.hairStyle = OLD_BOY_HAIR[c.hairStyle];
      if (c.hairColor === 'chestnut') c.hairColor = 'original';
      if (c.skin === 'peach') c.skin = 'original';
      const styles = window.MoonChar.styles[c.gender];
      if (!c.hairStyle || !styles.includes(c.hairStyle)) c.hairStyle = styles[0];
      if (!c.hairColor) c.hairColor = defaultCharacter.hairColor;
      if (!c.skin) c.skin = defaultCharacter.skin;
      const outfits = window.MoonChar.outfits(c.gender).map(([k]) => k);
      if (!c.outfit || !outfits.includes(c.outfit)) c.outfit = outfits[0];
      delete c.acc; delete c.prop;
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
    /* 커스터마이저는 사용자가 고른 표정(draft.eyes)이 그대로 살아나야 한다.
       v5 — mood를 'awake'로 두어 eyes가 'happy'로 덮어씌워지지 않게 함 */
    $('#czChar').innerHTML = window.MoonChar.render(charOpts({ ...draft, mood: 'awake', halo: true, legs: true }));
  }
  function renderWalkChar() {
    const mood = session.cry.state === 'crying' ? 'cry'
      : session.cry.state === 'wipe' ? 'wipe'
        : session.cry.state === 'comforted' ? 'calm'
          : 'awake';
    $('#walkChar').innerHTML = window.MoonChar.render(charOpts({ mood, legs: true, prop: 'none' }));
  }
  function renderDeskChar() {
    const el = $('#deskArt');
    if (el) el.innerHTML = window.MoonChar.deskScene(charOpts());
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
  const HAIR_OPTIONS = window.MoonChar.styleLabels;

  const OPTIONS = {
    hairColor: [['original', '원본'], ['cocoa', '밤흑갈'], ['chestnut', '밤색'], ['ash', '애쉬브라운'],
                ['milktea', '밀크티'], ['rose', '로즈브라운'], ['lavender', '라벤더']],
    skin: [['original', '원본'], ['porcelain', '밝은 살구'], ['beige', '웜 베이지'], ['cocoa', '코코아']],
    eyes: [['awake', '동그란 눈'], ['happy', '방긋'], ['sleepy', '졸린 눈'], ['sparkle', '반짝']],
    blush: [[true, '볼터치 있어요'], [false, '볼터치 없이']],
  };

  function hairCards() {
    return HAIR_OPTIONS[draft.gender].map(([v, l]) =>
      `<button class="opt-chip hair-card" data-key="hairStyle" data-val="${v}" aria-label="${l}" aria-pressed="false">
        <span class="cz-thumb">${window.MoonChar.hairThumb(draft.gender, v, draft.hairColor, draft.skin)}</span>
        <span class="cz-card-label">${l}</span>
      </button>`).join('');
  }
  function outfitCards() {
    return window.MoonChar.outfits(draft.gender).map(([v, l]) =>
      `<button class="opt-chip outfit-card" data-key="outfit" data-val="${v}" aria-label="${l}" aria-pressed="false">
        <span class="cz-thumb">${window.MoonChar.outfitThumb(draft.gender, v, draft.skin)}</span>
        <span class="cz-card-label">${window.MoonChar.outfitShort(draft.gender, v)}</span>
      </button>`).join('');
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
    syncCustomizer();
  }

  function syncCustomizer() {
    if (!HAIR_OPTIONS[draft.gender].some(([v]) => v === draft.hairStyle)) {
      draft.hairStyle = HAIR_OPTIONS[draft.gender][0][0];
    }
    $('#optHairStyle').innerHTML = hairCards();
    $('#optOutfit').innerHTML = outfitCards();
    $$('.gender-chip', $('#customizer')).forEach((b) => b.classList.toggle('active', b.dataset.gender === draft.gender));
    $$('.opt-chip, .swatch', $('#customizer')).forEach((btn) => {
      const k = btn.dataset.key;
      if (!k) return;
      let v = btn.dataset.val;
      if (k === 'blush') v = v === 'true';
      const on = draft[k] === v;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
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
        draft.outfit = window.MoonChar.outfits(next)[0][0];
        syncCustomizer();
      }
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
    $('#czStart').innerHTML = czMode === 'onboard' ? '이대로 시작할게요 <span aria-hidden="true">›</span>' : '완료 <span aria-hidden="true">›</span>';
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
      switchTab('walk');
      setTimeout(() => openPoem(), 420);
    }
  });

  $('#settingsBtn').addEventListener('click', () => openCustomizer('edit'));
  $('#poemTopBtn').addEventListener('click', () => openPoem());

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
  function buildDeskScene() {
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

    const input = $('#letterInput');
    if (document.activeElement !== input) input.value = todaysLetter ? todaysLetter.text : '';

    // 내가 남긴 문구는 밤 시 화면에서만 보인다 — 잠자리 카드 아래 목록은 두지 않는다
    const list = $('#lettersList');
    if (list) {
      list.innerHTML = '';
      list.hidden = true;
    }

    $('#previewLabel').textContent = session.dayOffset ? `· ${base.getMonth() + 1}월 ${base.getDate()}일 밤` : '';
    $('#previewBadge').hidden = !session.dayOffset;
    $('#previewReset').hidden = !session.dayOffset;
    const bs = $('#brandSub');
    if (bs) bs.textContent = session.dayOffset ? '내일 밤을 미리 보는 중' : `${NAME} 님의 포근한 밤`;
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

  const AMBIENT = { poem: 1, forest: 1, sea: 1, cry: 1 };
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
      ? `<p class="poem-line mine" data-i="${i}">${escapeHtml(l.text)}</p>`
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
    switchTab('walk');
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

  /* 직접 적은 메뉴도 이름 속 낱말로 칼로리·탄단지를 어림한다 */
  const FOOD_GUESS = [
    { keys: ['공기밥', '밥', '비빔밥', '볶음밥', '덮밥', '김밥', '주먹밥'], kcal: 320, carb: 62, protein: 7, fat: 4, emoji: '🍚' },
    { keys: ['라면', '우동', '칼국수', '국수', '짜장', '짬뽕', '파스타', '스파게티'], kcal: 480, carb: 74, protein: 14, fat: 13, emoji: '🍜' },
    { keys: ['찌개', '국', '탕', '스프', '전골'], kcal: 220, carb: 13, protein: 15, fat: 11, emoji: '🍲' },
    { keys: ['불고기', '삼겹살', '갈비', '스테이크', '제육', '돈까스', '탕수육', '치킨', '닭갈비'], kcal: 520, carb: 18, protein: 33, fat: 32, emoji: '🍖' },
    { keys: ['생선', '고등어', '연어', '참치', '조개', '새우', '오징어', '회'], kcal: 260, carb: 6, protein: 28, fat: 13, emoji: '🐟' },
    { keys: ['계란', '달걀', '에그'], kcal: 90, carb: 1, protein: 7, fat: 6, emoji: '🥚' },
    { keys: ['샐러드', '야채', '채소', '나물', '김치'], kcal: 110, carb: 11, protein: 3, fat: 5, emoji: '🥗' },
    { keys: ['샌드위치', '토스트', '빵', '베이글', '크루아상'], kcal: 330, carb: 40, protein: 11, fat: 13, emoji: '🥪' },
    { keys: ['피자'], kcal: 620, carb: 62, protein: 26, fat: 28, emoji: '🍕' },
    { keys: ['버거', '햄버거'], kcal: 560, carb: 50, protein: 24, fat: 28, emoji: '🍔' },
    { keys: ['떡볶이', '만두', '튀김', '핫도그'], kcal: 430, carb: 62, protein: 11, fat: 15, emoji: '🍢' },
    { keys: ['과일', '사과', '바나나', '딸기', '포도', '귤', '수박'], kcal: 110, carb: 26, protein: 1, fat: 0, emoji: '🍎' },
    { keys: ['요거트', '요구르트', '우유', '치즈'], kcal: 150, carb: 14, protein: 8, fat: 6, emoji: '🥛' },
    { keys: ['커피', '라떼', '차', '주스', '음료', '탄산'], kcal: 90, carb: 16, protein: 2, fat: 2, emoji: '☕' },
    { keys: ['과자', '쿠키', '케이크', '빙수', '초콜릿', '아이스크림'], kcal: 280, carb: 38, protein: 3, fat: 13, emoji: '🍪' },
    { keys: ['술', '맥주', '소주', '와인'], kcal: 160, carb: 10, protein: 1, fat: 0, emoji: '🍶' }
  ];

  function estimateFood(text) {
    const t = String(text);
    const hit = FOOD_GUESS.find((g) => g.keys.some((k) => t.includes(k)));
    const base = hit || { kcal: 350, carb: 45, protein: 16, fat: 13, emoji: '🍽' };
    const n = Math.max(1, Math.min(3, Math.round(base.kcal / 260)));
    /* 알려진 메뉴와 붙여 보기 — 비슷한 이름이면 그 영양값을 그대로 쓴다 */
    const kcal = base.kcal;
    const carb = Math.round(base.carb);
    const protein = Math.round(base.protein);
    const fat = Math.round(base.fat);
    return {
      id: 'custom-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      name: String(text).slice(0, 40),
      short: String(text).slice(0, 12),
      emoji: base.emoji,
      kcal, carb, protein, fat,
      sodium: Math.round(protein * 38 + 180),
      sugar: Math.round(carb * 0.12),
      satfat: Math.round(fat * 0.35),
      fiber: Math.max(1, Math.round(carb * 0.08)),
      custom: true
    };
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
    const hit = matchFood(text);
    let food;
    if (hit && text.length <= hit.short.length + 2) {
      food = hit;                                   // 짧게 적은 이름은 그대로
    } else if (hit) {
      /* 긴 문장 속에 아는 메뉴가 들어 있으면 그 영양값을 빌려 오되 이름은 내가 적은 대로 */
      food = { ...hit, id: hit.id + '-' + Date.now(), name: text.slice(0, 40), short: text.slice(0, 12) };
    } else {
      food = estimateFood(text);
    }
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

  /* ---------- 지난 마음 기록 — 월별 달력 ---------- */
  const cal = { month: null, sel: null };
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  function moodRecordOf(dateKey) { return state.moods.find((m) => m.date === dateKey); }

  function shiftMonth(n) {
    if (!cal.month) return;
    const next = new Date(cal.month.getFullYear(), cal.month.getMonth() + n, 1);
    const now = new Date();
    const limit = new Date(now.getFullYear(), now.getMonth(), 1);
    if (next > limit) return;
    cal.month = next;
    const y = next.getFullYear(), m = next.getMonth();
    const inMonth = state.moods
      .filter((r) => r.date && r.date.length === 10)
      .filter((r) => { const d = new Date(r.date + 'T00:00:00'); return d.getFullYear() === y && d.getMonth() === m; })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
    cal.sel = inMonth.length ? inMonth[0].date : null;
    renderCalendar();
  }

  function calendarDayLabel(dateKey) {
    const d = new Date(dateKey + 'T00:00:00');
    return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`;
  }

  function renderCalendarDetail() {
    const el = $('#mcDetail');
    if (!el) return;
    if (!cal.sel) {
      el.innerHTML = `<div class="mcd-face mcd-empty-face" aria-hidden="true">✧</div>
        <div class="mcd-body">
          <div class="mcd-top"><strong>이 달의 마음</strong></div>
          <p class="mcd-empty">기록이 있는 날짜를 눌러 그날의 마음을 꺼내 볼 수 있어요.</p>
        </div>`;
      return;
    }
    const rec = moodRecordOf(cal.sel);
    const todayKey = dkey(new Date());
    const when = cal.sel === todayKey ? '오늘' : calendarDayLabel(cal.sel);
    if (!rec) {
      el.innerHTML = `<div class="mcd-face mcd-empty-face" aria-hidden="true">✧</div>
        <div class="mcd-body">
          <div class="mcd-top"><strong>${when}</strong><span class="mcd-date">${cal.sel.replace(/-/g, '.')}</span></div>
          <p class="mcd-empty">이 날은 남긴 마음이 없어요. 오늘 한 줄 적어 두면 여기에 담겨요.</p>
        </div>`;
      return;
    }
    const m = window.MoonData.moodOptions.find((x) => x.id === rec.mood) || { label: rec.mood };
    el.innerHTML = `<div class="mcd-face">${window.MoonChar.face(rec.mood, { size: 38 })}</div>
      <div class="mcd-body">
        <div class="mcd-top"><strong>${m.label}</strong>${rec.demo ? '<span class="demo-chip">예시</span>' : ''}<span class="mcd-date">${when}</span></div>
        ${rec.memo ? `<p class="mcd-memo">${escapeHtml(rec.memo)}</p>` : '<p class="mcd-memo" style="opacity:.6">한마디는 적지 않았어요.</p>'}
      </div>`;
  }

  function renderCalendar() {
    const grid = $('#mcGrid');
    if (!grid) return;
    const now = new Date();
    const todayKey = dkey(now);
    if (!cal.month) cal.month = new Date(now.getFullYear(), now.getMonth(), 1);
    if (!cal.sel) cal.sel = todayKey;
    const y = cal.month.getFullYear();
    const m = cal.month.getMonth();
    $('#mcTitle').textContent = `${y}년 ${m + 1}월`;
    const curMonth = (now.getFullYear() === y && now.getMonth() === m);
    $('#mcNext').disabled = curMonth;
    const firstDow = new Date(y, m, 1).getDay();
    const lastDay = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push('<span class="mc-day empty" aria-hidden="true"></span>');
    for (let d = 1; d <= lastDay; d++) {
      const key = `${y}-${pad(m + 1)}-${pad(d)}`;
      const rec = moodRecordOf(key);
      const opt = rec ? window.MoonData.moodOptions.find((x) => x.id === rec.mood) : null;
      const cls = ['mc-day'];
      if (rec) cls.push('has');
      if (key === todayKey) cls.push('today');
      if (key === cal.sel) cls.push('sel');
      cells.push(`<button class="${cls.join(' ')}" data-date="${key}"
        aria-label="${calendarDayLabel(key)}${opt ? ' ' + opt.label : ''}" aria-pressed="${key === cal.sel}">
        <span class="mc-num">${d}</span>
        ${rec ? `<span class="mc-mood">${window.MoonChar.face(rec.mood, { size: 18 })}</span>` : '<span class="mc-dot" aria-hidden="true"></span>'}
      </button>`);
    }
    grid.innerHTML = cells.join('');
    renderCalendarDetail();
  }

  $('#mcPrev').addEventListener('click', () => shiftMonth(-1));
  $('#mcNext').addEventListener('click', () => shiftMonth(1));
  $('#mcGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.mc-day[data-date]');
    if (!btn) return;
    cal.sel = btn.dataset.date;
    renderCalendar();
  });

  function renderMood() {
    renderMoodGrid();
    renderCalendar();
  }

  $('#moodSave').addEventListener('click', () => {
    if (!session.moodDraft) { toast('오늘 기분을 먼저 골라 주세요'); return; }
    const key = dkey(today());
    const memo = $('#moodMemo').value.trim();
    const found = state.moods.find((m) => m.date === key);
    if (found) { found.mood = session.moodDraft; found.memo = memo; delete found.demo; }
    else state.moods.push({ date: key, mood: session.moodDraft, memo });
    save();
    cal.month = new Date(today().getFullYear(), today().getMonth(), 1);
    cal.sel = key;
    renderCalendar();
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
    buildSeaScroll();
  }

  /* ---------- 밤바다 배경 스크롤 (걷는 속도에 맞춰 왼쪽으로 흐른다) ---------- */
  function buildSeaScroll() {
    const far = $('#seaFar');
    const sand = $('#sandTrack');
    if (!far || !sand) return;

    /* 먼 바다 실루엣 — 등대 · 작은 섬 · 부표 (한 폭 390, 두 번 이어 붙여 끊김 없이) */
    const farArt = `
      <g>
        <path d="M28 58c6-9 16-13 26-11 3-6 10-9 17-7 8 2 12 9 12 18Z" fill="#1b2a4d"/>
        <path d="M74 26h7l3 24H71Z" fill="#2a3c62"/>
        <path d="M70 20h15v7H70ZM74 12h7v8h-7Z" fill="#33486f"/>
        <rect x="74" y="13" width="7" height="6" rx="1" fill="#ffe6a8" opacity=".85"/>
        <path d="M81 15 104 6 104 24Z" fill="#ffe6a8" opacity=".14"/>
        <path d="M74 14h7" stroke="#ffefc4" stroke-width="1"/>
        <path d="M160 58c4-7 11-10 18-8 2-4 7-6 12-4 5 1 8 6 8 12Z" fill="#1b2a4d"/>
        <path d="M176 40c3-5 9-6 12-1" stroke="#22345a" stroke-width="2" fill="none"/>
        <g transform="translate(246 44)">
          <path d="M0 6h9l-1.6 9H1.6Z" fill="#2d4068"/>
          <path d="M0 6h9" stroke="#ffe6a8" stroke-width="1.4"/>
          <path d="M4.5 6V1" stroke="#33486f" stroke-width="1.2"/>
          <circle cx="4.5" cy="1" r="1.6" fill="#ffe6a8" opacity=".9"/>
        </g>
        <path d="M300 58c8-4 22-4 30 0Z" fill="#1b2a4d"/>
        <rect x="316" y="38" width="2" height="14" fill="#22345a"/>
        <path d="M318 38l10 4-10 4Z" fill="#3a4c74" opacity=".8"/>
      </g>`;
    far.innerHTML = `<svg class="far-svg" viewBox="0 0 780 60" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
      <g>${farArt}</g><g transform="translate(390 0)">${farArt}</g>
    </svg>`;

    /* 모래사장 — 발자국 · 조개 · 작은 돌 · 불가사리 */
    const shell = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="M0 0c-5-1-8-5-8-9 0-2 1-3 3-3 4 0 9 4 9 8 0 2-2 4-4 4Z" fill="#b39ab4" opacity=".75"/>
      <path d="M0 0c5-1 8-5 8-9 0-2-1-3-3-3-4 0-9 4-9 8 0 2 2 4 4 4Z" fill="#c7b0c4" opacity=".7"/>
      <path d="M0 -1v-8M-4 -2l-3-5M4 -2l3-5" stroke="#8d7791" stroke-width="1" opacity=".7"/></g>`;
    const pebble = (x, y, s) => `<ellipse cx="${x}" cy="${y}" rx="${8 * s}" ry="${4.6 * s}" fill="#665573" opacity=".55"/>`;
    const starfish = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#bfa2ad" opacity=".7">
      <path d="M0-9 2.6-3 9-2.6 4 1.6 5.6 8 0 4.6-5.6 8-4 1.6-9-2.6-2.6-3Z"/></g>`;
    const print = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})" fill="#5a4a66" opacity=".5">
      <ellipse cx="0" cy="0" rx="3.4" ry="5.4"/><ellipse cx="0" cy="-6.6" rx="2" ry="2.4"/></g>`;
    let sandArt = '';
    for (let i = 0; i < 8; i++) {
      const x = 18 + i * 48;
      sandArt += print(x, 40 + (i % 2) * 3, i % 2 ? 10 : -8);
      sandArt += print(x + 13, 62 + (i % 3) * 2, i % 2 ? -12 : 8);
    }
    sandArt += pebble(40, 88, 1) + pebble(126, 96, .8) + pebble(214, 84, 1.1) + pebble(302, 94, .9) + pebble(360, 78, .8);
    sandArt += shell(96, 92, 1, -14) + shell(178, 76, .8, 18) + shell(268, 96, 1.1, -6) + shell(340, 70, .75, 22);
    sandArt += starfish(140, 66, 1) + starfish(244, 90, .8) + starfish(320, 100, .9);
    sand.innerHTML = `<svg class="sand-svg" viewBox="0 0 780 108" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
      <g>${sandArt}</g><g transform="translate(390 0)">${sandArt}</g>
    </svg>`;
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
    /* startedAt 이 0/없음/미래인 경우에도 절대 폭주하지 않게 방어 */
    const start = Number(session.walk.start) || 0;
    const now = Date.now();
    let elapsed = 0;
    if (session.walk.running && start > 0 && start <= now + 60000) {
      elapsed = Math.max(0, Math.floor((now - start) / 1000));
      elapsed = Math.min(elapsed, 60 * 60 * 12);      // 하루 반나절 넘는 값은 버린다
    } else {
      elapsed = Math.max(0, Math.round(Number(session.walk.elapsed) || 0));
    }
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
    const type = session.cry.state === 'crying' ? 'cry'
      : (state.walkTheme === 'sea' ? 'sea' : 'forest');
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
    const resume = Math.max(0, Math.min(Number(session.walk.elapsed) || 0, 60 * 60 * 12));
    session.walk.elapsed = resume;
    session.walk.start = Date.now() - resume * 1000;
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
    const gained = Math.max(0, Math.round(Number(session.walk.steps) || 0));
    session.walk.running = false;
    clearInterval(session.walk.timer);
    clearInterval(bubbleLoop);
    $('#walkScene').dataset.walking = 'false';
    $('#walkToggle').classList.remove('is-walking');
    $('#walkBtnText').textContent = '다시 산책하기';
    if (state.walk.date !== dkey(new Date())) state.walk = { date: dkey(new Date()), steps: 0 };
    state.walk.steps = Math.max(0, Math.round((Number(state.walk.steps) || 0) + gained));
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
    walkBgmStart();            // 산책 배경음 → 따뜻한 위로 음악(cry)
    cryNote(`${CRY_NOTE}<em>다 울 때까지 여기 있어 줄게요</em>`);
    session.cry.timer = setTimeout(finishCry, CRY_MS);
  }

  function finishCry() {
    if (session.cry.state !== 'crying') return;
    clearCryTimers();
    setCryState('wipe');
    walkBgmStart();            // 위로 음악 → 원래 산책 배경음(숲·바다)으로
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
    walkBgmStart();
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
