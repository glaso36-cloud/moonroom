/* ============================================================
   달빛방 · 달빛 친구 조립기 (v9 — 누끼 파츠 조합)
   맨몸 바디(목·양손·양발 포함) + 파자마 + 표정 얼굴 파츠를 겹쳐 그립니다.
   파츠 좌표는 assets/char/v9/parts.js (누끼 소스에서 자동 계산) 를 그대로 씁니다.
   gender:  girl | boy
   hairStyle: boy  → wave | sleek | dandy | perm
              girl → straight | wavy | bob | bun
   outfit:  boy  → bear | stripe | moon | cloud
            girl → bunny | fruit | star | cherry
   eyes:    awake | happy | sleepy | sparkle
   mood:    awake | happy | sleep | walk | cry | wipe | calm
   hairColor / skin: 원본(original) + 은은한 틴트
   ============================================================ */
(function () {
  'use strict';

  const P = window.MOON_CHAR_PARTS || { bodies: {}, faces: {} };
  const VER = '?v=9';              // 새 누끼 파츠가 캐시에 가리지 않도록
  const ROOT = 'assets/char/v9/';
  const PJ_ROOT = 'assets/char/outfit/';
  const DESK_ROOT = 'assets/char/desk/';

  /* ---------- 머리색 (원본은 그대로, 나머지는 은은한 틴트) ---------- */
  const HAIR = {
    original: { name: '원본',      hex: '#40373c', filter: 'none' },
    cocoa:    { name: '밤흑갈',    hex: '#37322b', filter: 'sepia(1) hue-rotate(2deg) saturate(.9) brightness(.70)' },
    chestnut: { name: '밤색',      hex: '#7c4939', filter: 'sepia(1) hue-rotate(-32deg) saturate(2.3) brightness(1.15)' },
    ash:      { name: '애쉬브라운', hex: '#9a8a77', filter: 'sepia(1) hue-rotate(-8deg) saturate(.7) brightness(1.95)' },
    milktea:  { name: '밀크티',    hex: '#c99477', filter: 'sepia(1) hue-rotate(-24deg) saturate(1.5) brightness(2.2)' },
    rose:     { name: '로즈브라운', hex: '#b87181', filter: 'sepia(1) hue-rotate(-64deg) saturate(1.7) brightness(1.8)' },
    lavender: { name: '라벤더',    hex: '#af90e7', filter: 'sepia(1) hue-rotate(-142deg) saturate(1.9) brightness(2.0)' }
  };

  /* ---------- 피부색 (피부 파츠 위에 곱하기/소프트라이트로 은은하게) ---------- */
  const SKIN = {
    original:  { name: '원본',      hex: '#fce8e6', color: null },
    porcelain: { name: '밝은 살구', hex: '#fdeadd', color: '#fff2e8', blend: 'soft-light', op: 0.55 },
    beige:     { name: '웜 베이지', hex: '#ecc9a7', color: '#f2cba6', blend: 'multiply',   op: 0.95 },
    cocoa:     { name: '코코아',    hex: '#c99367', color: '#cf9468', blend: 'multiply',   op: 0.95 }
  };

  /* 피부 파츠 모양 그대로 색을 얹는 레이어 (원본이면 안 그림) */
  function skinTintLayer(skin, maskSrc, box) {
    if (!skin.color) return '';
    return `<span class="ch-skin-tint" aria-hidden="true" style="${box || ''}background:${skin.color};` +
      `mix-blend-mode:${skin.blend};opacity:${skin.op};` +
      `-webkit-mask-image:url(${maskSrc});mask-image:url(${maskSrc})"></span>`;
  }

  /* ---------- 헤어 / 잠옷 목록 (표시 순서) ---------- */
  const STYLES = {
    boy:  [['wave', '가르마 푹신 웨이브'], ['sleek', '5:5 가르마'], ['dandy', '댄디 앞머리'], ['perm', '몽글 덮은 펌']],
    girl: [['straight', '긴 생머리'], ['wavy', '긴 웨이브'], ['bob', '단발'], ['bun', '높은 당고머리']]
  };

  /* key, 긴 이름, 카드 이름, 파츠 파일 */
  const OUTFITS = {
    boy: [
      ['bear',   '크림 곰돌이 파자마',   '곰돌이', 'boy_1_cream_bear'],
      ['stripe', '하늘빛 줄무늬 파자마', '줄무늬', 'boy_2_blue_stripe'],
      ['moon',   '네이비 달·별 파자마',  '달·별',  'boy_3_navy'],
      ['cloud',  '민트 구름 파자마',     '구름',   'boy_4_mint_cloud']
    ],
    girl: [
      ['bunny',  '베이비핑크 토끼 파자마', '토끼',  'girl_1_pink_bunny'],
      ['fruit',  '아이보리 과일 파자마',   '과일',  'girl_2_ivory_fruit'],
      ['star',   '연보라 별빛 파자마',     '별빛',  'girl_3_lavender_star'],
      ['cherry', '화이트 체리 파자마',     '체리',  'girl_4_white_cherry']
    ]
  };

  function gender(g) { return g === 'boy' ? 'boy' : 'girl'; }
  function styleOf(g, s) {
    const list = STYLES[g];
    return list.some(([k]) => k === s) ? s : list[0][0];
  }
  function outfitOf(g, k) {
    const list = OUTFITS[g];
    return (list.find(([key]) => key === k) || list[0]);
  }

  /* ---------- 표정 결정 ---------- */
  function expressionOf(o, ownEyes) {
    const mood = o.mood || 'awake';
    if (mood === 'sleep' || mood === 'wipe') return 'sleepy';
    if (mood === 'happy') return 'happy';
    if (mood === 'cry') return 'awake';           // 눈물은 따로 얹는다
    const e = o.eyes || 'awake';
    if (e === 'awake') return ownEyes === 'awake' ? '' : 'awake';
    return e;
  }

  function pct(v) { return (Math.round(v * 1000) / 1000) + '%'; }
  function src(p) { return ROOT + p + VER; }

  /* 한 장면 = 몸 + (머리색 틴트) + (피부 틴트) + 파자마 + (표정) */
  function build(o) {
    o = o || {};
    const g = gender(o.gender);
    const st = styleOf(g, o.hairStyle);
    const body = P.bodies[g + '/' + st];
    if (!body) return '';
    const [okey, , , file] = outfitOf(g, o.outfit);
    const pj = body.pj[file];
    const mood = o.mood || 'awake';
    const eyeKey = expressionOf(o, body.ownEyes);
    const face = eyeKey ? P.faces[g + '_' + eyeKey] : null;
    const hair = HAIR[o.hairColor] || HAIR.original;
    const skin = SKIN[o.skin] || SKIN.original;

    const layers = [];
    /* 1) 맨몸 바디 (목·양손·양발) */
    layers.push(`<img class="ch-body" src="${src(body.file)}" alt="" draggable="false">`);

    /* 2) 머리색·피부색 틴트 — 원본이면 아무 것도 얹지 않는다 */
    if (hair.filter !== 'none') {
      layers.push(`<img class="ch-tint ch-tint-hair" src="${src('body/hair_' + g + '_' + st + '.png')}"
        style="filter:${hair.filter}" alt="" draggable="false">`);
    }
    const skinMask = src('body/skin_' + g + '_' + st + '.png');
    layers.push(skinTintLayer(skin, skinMask, 'left:0;top:0;width:100%;height:100%;'));

    /* 3) 파자마 */
    if (pj) {
      layers.push(`<img class="ch-pj" src="${PJ_ROOT}${file}.png${VER}" alt=""
        style="left:${pct(pj.l)};top:${pct(pj.t)};width:${pct(pj.w)};height:${pct(pj.h)}" draggable="false">`);
    }

    /* 4) 표정 얼굴 파츠 */
    if (face) {
      const left = body.fx - face.ax * body.fw / face.fw;
      const top = body.fy - face.ay * body.fw * body.ratio / face.fw;
      const w = face.w * body.fw / face.fw;
      const h = w * (face.h / face.w) * body.ratio;
      layers.push(`<img class="ch-face" src="${src(face.file)}" alt=""
        style="left:${pct(left)};top:${pct(top)};width:${pct(w)};height:${pct(h)}" draggable="false">`);
      layers.push(skinTintLayer(skin, src(face.file),
        `left:${pct(left)};top:${pct(top)};width:${pct(w)};height:${pct(h)};`));
    }

    /* 5) 우는 중이면 눈물 */
    if (mood === 'cry') {
      const cx = body.fx, cy = body.fy - body.fw * 0.13;
      layers.push(`<span class="ch-tear t1" style="left:${pct(cx - body.fw * 0.17)};top:${pct(cy)}"></span>
        <span class="ch-tear t2" style="left:${pct(cx + body.fw * 0.17)};top:${pct(cy)}"></span>
        <span class="ch-tear t3" style="left:${pct(cx - body.fw * 0.15)};top:${pct(cy)}"></span>
        <span class="ch-tear t4" style="left:${pct(cx + body.fw * 0.19)};top:${pct(cy)}"></span>`);
    }

    const cls = ['chibi', 'ch-' + g, 'ch-mood-' + mood, 'ch-oj-' + okey];
    if (o.halo) cls.push('ch-halo');
    return `<div class="${cls.join(' ')}" style="--ch-ratio:${body.ratio};--ch-fy:${body.fy}"
      data-gender="${g}" data-style="${st}" data-outfit="${okey}" data-eyes="${eyeKey || 'awake'}" data-mood="${mood}">
      ${layers.join('')}
      <span class="ch-shadow" aria-hidden="true"></span>
    </div>`;
  }

  function render(o) { return build(o); }

  /* ============================================================
     커스터마이저 썸네일
     ============================================================ */
  function hairThumb(g, style, hairColor, skinTone) {
    const gg = gender(g);
    const st = styleOf(gg, style);
    const body = P.bodies[gg + '/' + st];
    if (!body || !body.thumb) return '';
    const hair = HAIR[hairColor] || HAIR.original;
    const skin = SKIN[skinTone] || SKIN.original;
    const layers = [`<img class="th-body" src="${src(body.thumb.base)}" alt="">`];
    if (skin.color) {
      layers.push(skinTintLayer(skin, src(body.thumb.skin), 'left:0;top:0;width:100%;height:100%;'));
    }
    if (hair.filter !== 'none') {
      layers.push(`<img class="th-tint" src="${src(body.thumb.hair)}" style="filter:${hair.filter}" alt="">`);
    }
    return `<span class="thumb thumb-hair">${layers.join('')}</span>`;
  }

  function outfitThumb(g, outfitKey, skinTone) {
    const gg = gender(g);
    const [, , , file] = outfitOf(gg, outfitKey);
    return `<span class="thumb thumb-outfit"><img src="${PJ_ROOT}${file}.png${VER}" alt=""></span>`;
  }

  /* ============================================================
     기분 얼굴 (아이콘) — 달력·기분 카드에 씀
     ============================================================ */
  const MOOD_FACE = {
    joy:     { bg: '#f8dfc0', line: '#a97c58' },
    calm:    { bg: '#ddd2f7', line: '#7f6bab' },
    tired:   { bg: '#cbdcf3', line: '#6d86a8' },
    sad:     { bg: '#cbd7ee', line: '#6a7ea6' },
    anxious: { bg: '#c8ead9', line: '#5f9583' },
    angry:   { bg: '#f6cbd2', line: '#b26f7f' }
  };

  function moodFace(id, opts) {
    const c = MOOD_FACE[id] || MOOD_FACE.calm;
    const o = opts || {};
    const size = o.size || 40;
    const eyes = {
      joy: `<path d="M12 18q3-4 6 0M22 18q3-4 6 0" stroke="${c.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      calm: `<path d="M12 19q3 2.6 6 0M22 19q3 2.6 6 0" stroke="${c.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      tired: `<path d="M12 19h6M22 19h6" stroke="${c.line}" stroke-width="1.8" stroke-linecap="round"/><path d="M18.6 22h2.8" stroke="${c.line}" stroke-width="1.4" stroke-linecap="round"/>`,
      sad: `<circle cx="15" cy="19" r="1.8" fill="${c.line}"/><circle cx="25" cy="19" r="1.8" fill="${c.line}"/><path d="M11 14.6q4-2.4 7 0M22 14.6q4-2.4 7 0" stroke="${c.line}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
      anxious: `<circle cx="15" cy="18" r="1.6" fill="${c.line}"/><circle cx="25" cy="18" r="1.6" fill="${c.line}"/><path d="M10.6 13.6q4-1.4 7 .6M22.4 14.2q3-2 7-.6" stroke="${c.line}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
      angry: `<path d="M11 14.4 18 17M29 14.4 22 17" stroke="${c.line}" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.4" cy="19.6" r="1.7" fill="${c.line}"/><circle cx="24.6" cy="19.6" r="1.7" fill="${c.line}"/>`
    };
    const mouth = {
      joy: `<path d="M16 24q4 5 8 0" stroke="${c.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      calm: `<path d="M17 25q3 2.4 6 0" stroke="${c.line}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
      tired: `<path d="M17 26q3 1.6 6 0" stroke="${c.line}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
      sad: `<path d="M17 27q3-3.4 6 0" stroke="${c.line}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
      anxious: `<path d="M16.6 26.4q2-2 3.4 0t3.4 0" stroke="${c.line}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
      angry: `<path d="M17 26.6q3-2 6 0" stroke="${c.line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    };
    return `<svg class="mood-face" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="20" cy="20" r="18.4" fill="${c.bg}"/>
      <circle cx="20" cy="20" r="18.4" fill="none" stroke="#fffaf0" stroke-opacity=".5" stroke-width="1.4"/>
      <ellipse cx="12.6" cy="22.6" rx="3" ry="1.8" fill="#f08fa4" opacity=".35"/>
      <ellipse cx="27.4" cy="22.6" rx="3" ry="1.8" fill="#f08fa4" opacity=".35"/>
      ${eyes[id] || eyes.calm}
      ${mouth[id] || mouth.calm}
    </svg>`;
  }

  /* ============================================================
     책상 씬 — 누끼 책상 그림 + 스탠드 불빛 + 끄적임 반짝임
     ============================================================ */
  function deskScene(o) {
    o = o || {};
    const g = gender(o.gender);
    const boy = g === 'boy';
    return `<div class="desk-art desk-${g}" role="img" aria-label="${boy ? '남자' : '여자'} 달빛 친구가 책상에서 끄적이는 모습">
      <span class="desk-halo"></span>
      <span class="desk-lamp-glow"></span>
      <img class="desk-img" src="${DESK_ROOT}${boy ? 'boy_desk' : 'girl_desk'}.png${VER}" alt="" draggable="false">
      <span class="desk-scratch" aria-hidden="true">
        <i></i><i></i><i></i><i></i>
      </span>
    </div>`;
  }

  window.MoonChar = {
    render: render,
    deskScene: deskScene,
    face: moodFace,
    hairThumb: hairThumb,
    outfitThumb: outfitThumb,
    hairColors: Object.keys(HAIR).slice(1),
    allHairColors: Object.keys(HAIR),
    skinTones: Object.keys(SKIN),
    styles: { girl: STYLES.girl.map(([k]) => k), boy: STYLES.boy.map(([k]) => k) },
    styleLabels: { girl: STYLES.girl.slice(), boy: STYLES.boy.slice() },
    outfits: (g) => OUTFITS[gender(g)].map(([k, name]) => [k, name]),
    outfitLabel: (g, k) => outfitOf(gender(g), k)[1],
    outfitShort: (g, k) => outfitOf(gender(g), k)[2],
    outfitFile: (g, k) => outfitOf(gender(g), k)[3],
    hairLabel: (g, k) => (HAIR[k] || HAIR.original).name,
    hairHex: (k) => (HAIR[k] || HAIR.original).hex,
    skinHex: (k) => (SKIN[k] || SKIN.original).hex,
    skinLabel: (k) => (SKIN[k] || SKIN.original).name,
    parts: P
  };
})();
