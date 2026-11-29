/* ============================================================
   달빛방 · 사람 캐릭터 SVG 렌더러 (v7 — 치비 그림체)
   동글동글 2등신 치비 · 부드러운 딥 플럼 브라운 외곽선 · 큰 초롱눈
   gender:    girl | boy
   hairStyle: girl → wave | straight | bun | short
              boy  → wave | sleek | dandy | perm
   hairColor: cocoa | chestnut | ash | milktea | rose | lavender
   skin:      porcelain | peach | beige | cocoa
   eyes:      awake | happy | sleepy | sparkle
   outfit:    boy  → check | moon | bear | charcoal
              girl → bunny | cherry | lavender | charcoal
   mood:      awake | happy | sleep | walk | cry | wipe | calm
   ============================================================ */
(function () {
  const HAIR = {
    cocoa:    { base: '#4a3550', shade: '#392740', light: '#6d5473', line: '#31213a', name: '밤흑갈' },
    chestnut: { base: '#7c4b39', shade: '#643a2c', light: '#a06b4f', line: '#4a2a20', name: '밤색' },
    ash:      { base: '#94806f', shade: '#7b6758', light: '#b49f8e', line: '#5c4a3e', name: '애쉬브라운' },
    milktea:  { base: '#c9a273', shade: '#b18a5c', light: '#e4c59c', line: '#84613c', name: '밀크티' },
    rose:     { base: '#b8767e', shade: '#9d5d67', light: '#d6999e', line: '#76404b', name: '로즈브라운' },
    lavender: { base: '#b3a0dd', shade: '#9783c6', light: '#cfc1ef', line: '#705da0', name: '라벤더' }
  };
  const SKIN = {
    porcelain: { base: '#fce4d6', shade: '#f4c6b4', line: '#e0ab96', hi: '#fff8f2', name: '밝은 살구' },
    peach:     { base: '#f8d3bd', shade: '#edb79f', line: '#d79c82', hi: '#ffeade', name: '살구' },
    beige:     { base: '#edbfa0', shade: '#dda684', line: '#c58f70', hi: '#f9dcc6', name: '웜 베이지' },
    cocoa:     { base: '#cb916f', shade: '#b67859', line: '#9d6247', hi: '#e0ad8b', name: '코코아' }
  };

  const INK = '#583d4d';          // 부드러운 딥 플럼 브라운 외곽선
  const MOUTH = '#c4677f';
  const MOUTH_IN = '#f2a3b2';
  const TONGUE = '#f08fa4';
  const EYE_Y = 81;
  const EYE_L = 80.6, EYE_R = 119.4;
  const HEAD = 'M100 17.5C124.8 17.5 145 34 146 60C146.8 78 140.6 94 130 102.6C121 110 111 113.4 100 113.4C89 113.4 79 110 70 102.6C59.4 94 53.2 78 54 60C55 34 75.2 17.5 100 17.5Z';
  const TORSO = 'M100 111C89 111 80 114.8 75.4 121.8C71.4 128 70.4 136 71.4 145C72.4 154 71.8 163 70.8 170C69.8 174.6 73.4 177.4 78.6 177.4L121.4 177.4C126.6 177.4 130.2 174.6 129.2 170C128.2 163 127.6 154 128.6 145C129.6 136 128.6 128 124.6 121.8C120 114.8 111 111 100 111Z';

  /* =============== 잠옷 =============== */
  const OUTFIT = {
    boy: {
      check: {
        name: '하늘색 체크 파자마', short: '체크', fill: '#b9cdf0', fill2: '#a4bde8', deep: '#7d9bcb',
        cuff: '#e2edfc', pattern: '#ffffff', line: '#7f99c7',
        shoe: '#f7ead2', shoeEar: '#f2dcbc', shoeFace: '#fffaf0', shoeLine: '#c9a97c',
        pants: '#a2bce7', pantsShade: '#829fd0', kind: 'check'
      },
      moon: {
        name: '네이비 달·별 파자마', short: '달·별', fill: '#4d5880', fill2: '#434d72', deep: '#333a58',
        cuff: '#8f9ac0', pattern: '#f6e3a6', line: '#2f3550',
        shoe: '#3d4566', shoeEar: '#39405e', shoeFace: '#5a638a', shoeLine: '#262c42',
        pants: '#414b6e', pantsShade: '#333a58', kind: 'moon'
      },
      bear: {
        name: '크림 베이지 곰돌이 파자마', short: '곰돌이', fill: '#f6e8ce', fill2: '#eeddbd', deep: '#d7c19b',
        cuff: '#fff8ea', pattern: '#d3ae7f', line: '#b99a70',
        shoe: '#f3e3c6', shoeEar: '#e9d5b1', shoeFace: '#fffaf0', shoeLine: '#c2a276',
        pants: '#ead5b1', pantsShade: '#d6bd96', kind: 'bear'
      },
      charcoal: {
        name: '차콜 별·달 파자마', short: '차콜 별·달', fill: '#4f4c5a', fill2: '#46434f', deep: '#35323d',
        cuff: '#8a8798', pattern: '#d7d2e6', line: '#302d38',
        shoe: '#45424e', shoeEar: '#3f3c47', shoeFace: '#605c6b', shoeLine: '#2a2732',
        pants: '#44414d', pantsShade: '#35323c', kind: 'moon'
      }
    },
    girl: {
      bunny: {
        name: '베이비핑크 토끼·리본 파자마', short: '토끼·리본', fill: '#f9dce6', fill2: '#f4ccd9', deep: '#e5adc0',
        cuff: '#fff4f7', pattern: '#ffffff', line: '#dba3b6',
        shoe: '#fdf1f4', shoeEar: '#fdf1f4', shoeFace: '#fffdfd', shoeLine: '#e0b7c3',
        pants: '#f0c6d6', pantsShade: '#dfaec1', kind: 'bunny'
      },
      cherry: {
        name: '아이보리 체리 파자마', short: '체리', fill: '#fbf1e1', fill2: '#f3e4cd', deep: '#e2cbaa',
        cuff: '#fffaf0', pattern: '#d7576c', line: '#c0a583',
        shoe: '#f7ecdb', shoeEar: '#f0e2cb', shoeFace: '#fffaf0', shoeLine: '#c8ae89',
        pants: '#f2e2c9', pantsShade: '#e0ccae', kind: 'cherry', ribbon: '#d7576c'
      },
      lavender: {
        name: '연보라·크림 곰돌이 파자마', short: '연보라 곰', fill: '#ded2f4', fill2: '#efe4c9', deep: '#c3b0e2',
        cuff: '#f8f0dd', pattern: '#f7eedb', line: '#a795c9',
        shoe: '#d9c9f0', shoeEar: '#d0bfe9', shoeFace: '#f7f0fd', shoeLine: '#a695c4',
        pants: '#c9b9e8', pantsShade: '#b3a0d8', kind: 'bear'
      },
      charcoal: {
        name: '차콜 곰돌이 파자마', short: '차콜 곰', fill: '#514d5b', fill2: '#484450', deep: '#38353f',
        cuff: '#8d8a9b', pattern: '#cbc4d8', line: '#31303a',
        shoe: '#46434f', shoeEar: '#403d48', shoeFace: '#625e6d', shoeLine: '#2b2833',
        pants: '#443f4d', pantsShade: '#36323d', kind: 'bear'
      }
    }
  };
  const GIRL_STYLES = ['wave', 'straight', 'bun', 'short'];
  const BOY_STYLES = ['wave', 'sleek', 'dandy', 'perm'];
  const HAIR_LABEL = {
    girl: { wave: '긴 웨이브 뱅', straight: '긴 생머리 풀뱅', bun: '높은 당고머리', short: '물결 단발' },
    boy: { wave: '가르마 푹신 웨이브', sleek: '5:5 가르마', dandy: '댄디 앞머리', perm: '몽글 덮은 펌' }
  };
  let uid = 0;

  /* ---------------- 공통 헬퍼 ---------------- */
  /* 여러 도형의 합집합 실루엣에 한 번만 외곽선을 두르는 기법 */
  function outlined(shapes, fill, line, w) {
    const l = line || INK;
    const sw = w || 3;
    return `<g fill="${l}" stroke="${l}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${shapes}</g>` +
      `<g fill="${fill}">${shapes}</g>`;
  }
  function hairMass(shapes, h, w) {
    return outlined(shapes, h.base, h.line, w || 2.8);
  }
  function strand(d, col, width, op) {
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${width}" stroke-linecap="round" opacity="${op}"/>`;
  }

  /* ---------------- 눈 ---------------- */
  function eyeShape(x, y, rx, ry) {
    return `M${x - rx} ${y + ry * 0.08}` +
      `C${x - rx} ${y - ry * 0.78} ${x - rx * 0.5} ${y - ry} ${x} ${y - ry}` +
      `C${x + rx * 0.5} ${y - ry} ${x + rx} ${y - ry * 0.78} ${x + rx} ${y + ry * 0.08}` +
      `C${x + rx} ${y + ry * 0.86} ${x + rx * 0.52} ${y + ry} ${x} ${y + ry}` +
      `C${x - rx * 0.52} ${y + ry} ${x - rx} ${y + ry * 0.86} ${x - rx} ${y + ry * 0.08}Z`;
  }
  const LID = (x, y, rx, ry) =>
    `M${x - rx * 1.02} ${y + ry * 0.04}C${x - rx * 1.02} ${y - ry * 0.82} ${x - rx * 0.52} ${y - ry * 1.04} ${x} ${y - ry * 1.04}` +
    `C${x + rx * 0.52} ${y - ry * 1.04} ${x + rx * 1.02} ${y - ry * 0.82} ${x + rx * 1.02} ${y + ry * 0.04}`;

  /* 맑은 초롱눈 — 짙은 보라-갈색 그라데이션 홍채 + 큰 흰 하이라이트 2개 + 반짝이 */
  function openEye(ctx, x, y, rx, ry, o) {
    const op = o || {};
    const girl = !!op.girl;
    const dir = x < 100 ? -1 : 1;
    return `<g class="eye">
      <path d="${eyeShape(x, y, rx, ry)}" fill="url(#${ctx.id}iris)"/>
      <ellipse cx="${x}" cy="${y + ry * 0.2}" rx="${rx * 0.48}" ry="${ry * 0.4}" fill="#2b1c34" opacity=".8"/>
      <path d="${eyeShape(x, y, rx, ry)}" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round" opacity=".9"/>
      <path d="${LID(x, y, rx, ry)}" fill="none" stroke="${INK}" stroke-width="3.1" stroke-linecap="round"/>
      <circle cx="${x - rx * 0.34}" cy="${y - ry * 0.3}" r="${rx * 0.34}" fill="#fffaef"/>
      <circle cx="${x + rx * 0.44}" cy="${y + ry * 0.46}" r="${rx * 0.16}" fill="#fffaef" opacity=".95"/>
      ${op.sparkle ? `<path d="M${x + rx * 0.12} ${y - ry * 0.8}l${rx * 0.16} ${rx * 0.34} ${rx * 0.34} ${rx * 0.16}-${rx * 0.34} ${rx * 0.16}-${rx * 0.16} ${rx * 0.34}-${rx * 0.16}-${rx * 0.34}-${rx * 0.34}-${rx * 0.16} ${rx * 0.34}-${rx * 0.16}Z" fill="#fffbe9"/>` : ''}
      <path d="M${x + dir * rx * 0.3} ${y + ry * 0.72}q${dir * -rx * 0.5} ${ry * 0.18} ${-dir * rx * 0.62} ${-ry * 0.02}"
        stroke="#ffffff" stroke-width="${rx * 0.14}" fill="none" stroke-linecap="round" opacity=".3"/>
      ${girl ? `<path d="M${x + dir * rx * 0.92} ${y - ry * 0.44}q${dir * 2.8} ${-2.2} ${dir * 4.6} ${-1}"
        stroke="${INK}" stroke-width="1.7" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  /* 반쯤 감긴 졸린 눈 */
  function halfEye(ctx, x, y, rx, ry, o) {
    const girl = !!(o && o.girl);
    const lid = y - ry * 0.32;
    const dir = x < 100 ? -1 : 1;
    return `<g class="eye">
      <g clip-path="url(#${ctx.id}lidl${x < 100 ? 'L' : 'R'})">
        <path d="${eyeShape(x, y, rx, ry)}" fill="url(#${ctx.id}iris)"/>
        <circle cx="${x - rx * 0.3}" cy="${y + ry * 0.12}" r="${rx * 0.3}" fill="#fffaef" opacity=".9"/>
      </g>
      <path d="M${x - rx * 1.02} ${lid + 1.4}C${x - rx * 0.6} ${lid - 1.6} ${x + rx * 0.6} ${lid - 1.6} ${x + rx * 1.02} ${lid + 1.4}"
        fill="none" stroke="${INK}" stroke-width="2.9" stroke-linecap="round"/>
      ${girl ? `<path d="M${x + dir * rx * 0.98} ${lid + 1}q${dir * 2} ${0.6} ${dir * 3} ${2}"
        stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  /* 반달 웃는 눈 */
  function smileEye(x, y, rx, ry, o) {
    const girl = !!(o && o.girl);
    const dir = x < 100 ? -1 : 1;
    return `<g class="eye">
      <path d="M${x - rx * 0.94} ${y + ry * 0.34}C${x - rx * 0.62} ${y - ry * 0.78} ${x + rx * 0.62} ${y - ry * 0.78} ${x + rx * 0.94} ${y + ry * 0.34}"
        fill="none" stroke="${INK}" stroke-width="${girl ? 4 : 3.6}" stroke-linecap="round"/>
      ${girl ? `<path d="M${x + dir * rx * 0.92} ${y + ry * 0.1}q${dir * 2.6} ${-0.8} ${dir * 4} ${0.9}"
        stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  /* 반짝 설레는 눈 */
  function sparkleEye(ctx, x, y, rx, ry, o) {
    return openEye(ctx, x, y, rx * 1.05, ry * 1.04, { ...(o || {}), sparkle: true });
  }

  /* 우는 눈 (><) */
  function cryEye(x, y, rx, ry, o) {
    const girl = !!(o && o.girl);
    return `<g class="eye">
      <path d="M${x - rx} ${y - ry * 0.44}C${x - rx * 0.4} ${y + ry * 0.8} ${x + rx * 0.4} ${y + ry * 0.8} ${x + rx} ${y - ry * 0.44}"
        fill="none" stroke="${INK}" stroke-width="${girl ? 3.6 : 3.2}" stroke-linecap="round"/>
    </g>`;
  }
  /* 잠든 눈 (∩) */
  function sleepEye(x, y, rx, ry, o) {
    const girl = !!(o && o.girl);
    return `<g class="eye">
      <path d="M${x - rx * 0.9} ${y + ry * 0.26}C${x - rx * 0.5} ${y - ry * 0.54} ${x + rx * 0.5} ${y - ry * 0.54} ${x + rx * 0.9} ${y + ry * 0.26}"
        fill="none" stroke="${INK}" stroke-width="${girl ? 3.3 : 2.9}" stroke-linecap="round"/>
    </g>`;
  }
  /* 부드럽게 감은 눈 */
  function calmEye(x, y, rx, ry, o) {
    const girl = !!(o && o.girl);
    const dir = x < 100 ? -1 : 1;
    return `<g class="eye">
      <path d="M${x - rx * 0.9} ${y + ry * 0.18}C${x - rx * 0.5} ${y - ry * 0.24} ${x + rx * 0.5} ${y - ry * 0.24} ${x + rx * 0.9} ${y + ry * 0.18}"
        fill="none" stroke="${INK}" stroke-width="${girl ? 3.1 : 2.7}" stroke-linecap="round" opacity=".92"/>
      ${girl ? `<path d="M${x + dir * rx * 0.94} ${y + ry * 0.1}q${dir * 2.2} ${0.2} ${dir * 3.2} ${1.6}"
        stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  function renderBrows(kind, boy, hair) {
    return '<g class="face-brow"></g>';
    const col = hair.shade;
    const w = boy ? 2.2 : 1.8;
    const op = boy ? '.55' : '.42';
    const y = boy ? 65.6 : 66.8;
    if (boy) {
      const arc = kind === 'cry'
        ? [`M70.6 ${y + 1.8}q8 -2.6 15.4 2.2`, `M113.6 ${y + 4}q7.4 -4.8 15.8 -2`]
        : kind === 'sleepy' || kind === 'sleep' || kind === 'calm'
          ? [`M70.8 ${y + 1.2}q8 -2.4 15.2 -0.4`, `M113.8 ${y}q7.6 -2 15.4 0.6`]
          : [`M70.6 ${y + 1}q8 -2.8 15.4 -0.2`, `M113.8 ${y - 0.4}q7.6 -2.6 15.4 0.2`];
      return `<g class="face-brow" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}">
        <path d="${arc[0]}"/><path d="${arc[1]}"/></g>`;
    }
    return `<g class="face-brow" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}">
      <path d="M72 ${y + 1.4}q7 -2.4 13.6 -0.6"/>
      <path d="M114.4 ${y + 0.8}q6.6 -1.8 13.6 0.6"/></g>`;
  }

  function renderEyes(ctx, kind, boy, hair) {
    const girl = !boy;
    const b = renderBrows(kind, boy, hair);
    const rx = 10.1, ry = 11.9;
    if (kind === 'cry') {
      return `<g class="face-cry">${cryEye(EYE_L, EYE_Y, rx, ry, { girl })}${cryEye(EYE_R, EYE_Y, rx, ry, { girl })}${b}</g>`;
    }
    if (kind === 'happy' || kind === 'joy') {
      return `<g class="face-happy">${smileEye(EYE_L, EYE_Y, rx, ry, { girl })}${smileEye(EYE_R, EYE_Y, rx, ry, { girl })}${b}</g>`;
    }
    if (kind === 'sleep') {
      return `<g class="face-sleep">${sleepEye(EYE_L, EYE_Y, rx, ry, { girl })}${sleepEye(EYE_R, EYE_Y, rx, ry, { girl })}${b}</g>`;
    }
    if (kind === 'sleepy') {
      return `<g class="face-sleepy">${halfEye(ctx, EYE_L, EYE_Y, rx, ry, { girl })}${halfEye(ctx, EYE_R, EYE_Y, rx, ry, { girl })}${b}</g>`;
    }
    if (kind === 'calm') {
      return `<g class="face-calm">${calmEye(EYE_L, EYE_Y, rx, ry, { girl })}${calmEye(EYE_R, EYE_Y, rx, ry, { girl })}${b}</g>`;
    }
    if (kind === 'sparkle') {
      return `<g class="face-sparkle">${sparkleEye(ctx, EYE_L, EYE_Y, rx, ry, { girl })}${sparkleEye(ctx, EYE_R, EYE_Y, rx, ry, { girl })}${b}</g>`;
    }
    return `<g class="face-awake">${openEye(ctx, EYE_L, EYE_Y, rx, ry, { girl })}${openEye(ctx, EYE_R, EYE_Y, rx, ry, { girl })}${b}</g>`;
  }

  function renderMouth(kind, boy) {
    if (kind === 'cry') {
      return `<path d="M94.4 103.6q5.6 -4.6 11.2 0" stroke="${MOUTH}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    }
    if (kind === 'sleep') {
      return `<path d="M96.4 102.6q3.6 3.2 7.2 0" stroke="${MOUTH}" stroke-width="2.3" fill="none" stroke-linecap="round" opacity=".85"/>`;
    }
    if (kind === 'happy' || kind === 'joy') {
      return `<path d="M92.4 100q7.6 13.4 15.2 0q-7.6 3.6-15.2 0Z" fill="${MOUTH}"/>
        <path d="M96.4 103.4q3.6 3.6 7.2 0q-3.6 1.4-7.2 0Z" fill="${TONGUE}"/>
        <path d="M92.4 100q7.6 13.4 15.2 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
    }
    if (kind === 'sleepy') {
      return `<ellipse cx="100" cy="103.4" rx="3" ry="3.6" fill="${MOUTH}"/>
        <ellipse cx="100" cy="104.4" rx="1.7" ry="1.7" fill="${MOUTH_IN}" opacity=".9"/>`;
    }
    if (kind === 'calm') {
      return `<path d="M95 101.4q5 4.6 10 0" stroke="${MOUTH}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".92"/>`;
    }
    if (kind === 'sniff') {
      return `<path d="M95 102.4q2.6 -2 4.6 0t4.6 0" stroke="${MOUTH}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>`;
    }
    if (kind === 'sparkle') {
      return `<path d="M93.6 100.4q6.4 9.8 12.8 0q-6.4 3-12.8 0Z" fill="${MOUTH}"/>
        <path d="M96.6 103q3.4 2.6 6.8 0q-3.4 1.2-6.8 0Z" fill="${TONGUE}"/>
        <path d="M93.6 100.4q6.4 9.8 12.8 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
    if (boy) {
      return `<path d="M95.2 101.6q4.8 4 9.6 0" stroke="${MOUTH}" stroke-width="2.3" fill="none" stroke-linecap="round"/>
        <path d="M95.8 101.2q4.2 -1.6 8.4 0" stroke="${MOUTH}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".5"/>`;
    }
    /* 여자 awake — 핑크 혀가 살짝 보이는 환한 미소 */
    return `<path d="M92.8 100.2q7.2 11.6 14.4 0q-7.2 3.2-14.4 0Z" fill="${MOUTH}"/>
      <path d="M96.6 103.2q3.4 3.4 6.8 0q-3.4 1.3-6.8 0Z" fill="${TONGUE}"/>
      <path d="M92.8 100.2q7.2 11.6 14.4 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }

  /* ---------------- 헤어 ---------------- */
  /* 여자 4종 */
  function girlHairBack(style, h) {
    if (style === 'straight') {
      const shapes = `
        <path d="M100 9C129 9 151 26 154 54C157 80 157 106 158 128C159 148 156 158 152 158C147 158 145 150 145 138C145 126 143 116 140 108L60 108C57 116 55 126 55 138C55 150 53 158 48 158C44 158 41 148 42 128C43 106 43 80 46 54C49 26 71 9 100 9Z"/>
        <ellipse cx="52" cy="120" rx="9" ry="26" transform="rotate(-4 52 120)"/>
        <ellipse cx="148" cy="120" rx="9" ry="26" transform="rotate(4 148 120)"/>`;
      return `<g class="hair-back">${hairMass(shapes, h, 2.9)}
        ${strand('M49 62C46 92 46 122 48 148', h.light, 2.2, '.22')}
        ${strand('M60 54C56 82 55 112 57 142', h.shade, 1.6, '.16')}
        ${strand('M151 62C154 92 154 122 152 148', h.light, 2.2, '.22')}
        ${strand('M140 54C144 82 145 112 143 142', h.shade, 1.6, '.16')}</g>`;
    }
    if (style === 'bun') {
      const shapes = `
        <path d="M100 20C126 20 148 36 151 60C153 76 152 92 150 106C148 118 148 124 146 128L54 128C52 124 52 118 50 106C48 92 47 76 49 60C52 36 74 20 100 20Z"/>
        <ellipse cx="100" cy="15" rx="17.5" ry="14.5"/>`;
      return `<g class="hair-back">${hairMass(shapes, h, 2.9)}
        ${strand('M86 9C88 16 92 22 98 26', h.light, 2, '.24')}</g>`;
    }
    if (style === 'short') {
      const shapes = `
        <path d="M100 11C129 11 151 29 154 56C156 74 155 92 154 104C153.4 114 149 120 143 118C137 116 136 108 134 100C132 92 129 84 124 78L76 78C71 84 68 92 66 100C64 108 63 116 57 118C51 120 46.6 114 46 104C45 92 44 74 46 56C49 29 71 11 100 11Z"/>
        <ellipse cx="52" cy="112" rx="8" ry="14" transform="rotate(-8 52 112)"/>
        <ellipse cx="148" cy="112" rx="8" ry="14" transform="rotate(8 148 112)"/>`;
      return `<g class="hair-back">${hairMass(shapes, h, 2.9)}
        ${strand('M51 72C48 86 47 100 49 112', h.light, 2, '.24')}
        ${strand('M149 72C152 86 153 100 151 112', h.light, 2, '.24')}</g>`;
    }
    /* wave — 긴 웨이브 */
    const shapes = `
      <path d="M100 9C129 9 151 26 154 54C157 76 157 92 158 110C159 124 157 134 158 144C159 156 154 162 149 158C143 153 145 142 143 132C141 122 139 116 136 110L64 110C61 116 59 122 57 132C55 142 57 153 51 158C46 162 41 156 42 144C43 134 41 124 42 110C43 92 43 76 46 54C49 26 71 9 100 9Z"/>
      <ellipse cx="52" cy="132" rx="10" ry="22" transform="rotate(-12 52 132)"/>
      <ellipse cx="148" cy="132" rx="10" ry="22" transform="rotate(12 148 132)"/>
      <ellipse cx="48" cy="152" rx="8" ry="12" transform="rotate(-22 48 152)"/>
      <ellipse cx="152" cy="152" rx="8" ry="12" transform="rotate(22 152 152)"/>`;
    return `<g class="hair-back">${hairMass(shapes, h, 2.9)}
      ${strand('M49 64C45 94 46 124 49 150', h.light, 2.4, '.24')}
      ${strand('M58 56C54 88 54 120 56 146', h.shade, 1.8, '.16')}
      ${strand('M151 64C155 94 154 124 151 150', h.light, 2.4, '.24')}
      ${strand('M142 56C146 88 146 120 144 146', h.shade, 1.8, '.16')}</g>`;
  }

  /* 물결 프린지 — 부드럽게 흐르는 앞머리 끝선 */
  function wavyEdge(x1, x2, y1, y2, amp, n) {
    const step = (x2 - x1) / n;
    const segs = [];
    for (let i = 0; i < n; i++) {
      const xa = x1 + step * i, xb = x1 + step * (i + 1);
      const ya = y1 + (y2 - y1) * (i / n), yb = y1 + (y2 - y1) * ((i + 1) / n);
      const k = (i % 2 === 0 ? 1 : -1) * amp;
      segs.push([xa, ya, xa + step * 0.34, ya + k, xb - step * 0.34, yb + k, xb, yb]);
    }
    return segs.map((s) => `C${s[2]} ${s[3]} ${s[4]} ${s[5]} ${s[6]} ${s[7]}`).join('');
  }

  /* 뭉근한 앞머리 락 — 길이가 조금씩 다른 둥근 락 */
  function lockEdge(x1, x2, base, tips) {
    const n = tips.length;
    const step = (x2 - x1) / n;
    let d = '';
    for (let i = 0; i < n; i++) {
      const xa = x1 + step * i, xb = xa + step;
      const m = xa + step * 0.5;
      const tip = tips[i];
      d += `C${xa + step * 0.38} ${base + (tip - base) * 0.55} ${m - step * 0.42} ${tip} ${m} ${tip}`;
      d += `C${m + step * 0.42} ${tip} ${xb - step * 0.38} ${base + (tip - base) * 0.55} ${xb} ${base}`;
    }
    return d;
  }

  /* 앞머리 끝에 살짝 흘러내리는 머리카락 한 가닥 */
  function lockStrand(x, y, len, w, tilt) {
    return `<path d="M${x} ${y}C${x - w} ${y + len * 0.34} ${x - w * 0.82} ${y + len * 0.78} ${x + tilt} ${y + len}` +
      `C${x + w * 0.92} ${y + len * 0.74} ${x + w * 1.12} ${y + len * 0.3} ${x + w * 0.42} ${y}Z"/>`;
  }

  function girlHairFront(style, h) {
    const sideLong = `
      <path d="M50 58C43 84 41 106 45 124C46.6 132 44 138 41 145C39 151 45 156 50 149C55 142 52 131 53 121C55 106 55 84 58 62Z"/>
      <path d="M150 58C157 84 159 106 155 124C153.4 132 156 138 159 145C161 151 155 156 150 149C145 142 148 131 147 121C145 106 145 84 142 62Z"/>`;
    const sideStraight = `
      <path d="M52 58C46 82 45 108 48 132C49 140 48 145 47 150C46.4 154 52 156 54.6 151C57 146 55.6 138 55.6 130C56.6 110 57 84 60 62Z"/>
      <path d="M148 58C154 82 155 108 152 132C151 140 152 145 153 150C153.6 154 148 156 145.4 151C143 146 144.4 138 144.4 130C143.4 110 143 84 140 62Z"/>`;
    const sideShort = `
      <path d="M50 58C44 78 43 94 46 106C47.4 112 45 118 43 123C41.6 127 46 131 50 126C54 121 52 114 53 107C55 96 55 80 58 62Z"/>
      <path d="M150 58C156 78 157 94 154 106C152.6 112 155 118 157 123C158.4 127 154 131 150 126C146 121 148 114 147 107C145 96 145 80 142 62Z"/>`;

    if (style === 'straight') {
      const d = `M100 6C130 6 152 24 154 52C155 62 154 70 152 74` +
        `C144 68 136 64 126 64C118 64 110 65 100 65C90 65 82 64 74 64C64 64 56 67 48 72` +
        `C46 64 45 54 46 44C50 22 72 6 100 6Z`;
      return `<g class="hair-front">${hairMass(`<path d="${d}"/>${sideStraight}` , h, 2.9)}
        ${strand('M68 26C62 40 60 54 61 64', h.light, 2.2, '.24')}
        ${strand('M132 26C138 40 140 54 139 64', h.light, 2.2, '.24')}
        ${strand('M100 14V54', h.shade, 1.6, '.16')}
        ${strand('M76 20C70 34 68 48 69 60', h.shade, 1.4, '.12')}
        ${strand('M124 20C130 34 132 48 131 60', h.shade, 1.4, '.12')}</g>`;
    }
    if (style === 'bun') {
      const d = `M100 6C130 6 152 24 154 52C155 62 154 70 152 74` +
        `C146 67 139 64 130 63C122 62 114 63 106 64C102 65 101 65 100 65` +
        `C98 65 92 64 84 64C76 64 68 64 60 66C54 67 50 68 48 72` +
        `C46 64 45 54 46 44C50 22 72 6 100 6Z`;
      return `<g class="hair-front">${hairMass(`<path d="${d}"/>${sideShort}` , h, 2.9)}
        <ellipse cx="100" cy="5" rx="19" ry="16" fill="${h.base}" stroke="${h.line}" stroke-width="2.6"/>
        <path d="M87 13C88 1 95-5 104-4C113-3 118 5 116 13C110 19 92 19 87 13Z" fill="${h.light}" opacity=".22"/>
        <path d="M90 20q10 4 20 0" stroke="${h.shade}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".4"/>
        <g class="hair-tie">
          <path d="M92 20.6q9 3.4 16 0" stroke="#f2b9c8" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        </g>
        ${strand('M66 26C60 40 58 54 59 64', h.light, 2.1, '.24')}
        ${strand('M134 26C140 40 142 54 141 64', h.light, 2.1, '.24')}</g>`;
    }
    if (style === 'short') {
      const d = `M100 6C130 6 152 24 154 52C155 62 154 71 152 75` +
        `C146 67 140 64 132 63C124 62 116 62 108 63C104 64 102 64 100 64` +
        `C97 64 92 63 86 63C78 63 70 65 62 66C56 67 51 68 48 71` +
        `C46 63 45 54 46 44C50 22 72 6 100 6Z`;
      return `<g class="hair-front">${hairMass(`<path d="${d}"/>${sideShort}` , h, 2.9)}
        ${strand('M64 28C58 42 55 56 56 68', h.light, 2.2, '.24')}
        ${strand('M136 28C142 42 145 56 144 68', h.light, 2.2, '.24')}
        ${strand('M50 96C49 106 50 114 52 120', h.shade, 1.5, '.2')}
        ${strand('M150 96C151 106 150 114 148 120', h.shade, 1.5, '.2')}</g>`;
    }
    /* wave — 긴 웨이브 뱅 */
    const d = `M100 6C130 6 152 24 154 52C155 62 154 72 152 76` +
      `C147 70 142 68 136 67C128 66 120 66 112 66C108 66 104 67 100 67` +
      `C96 67 92 66 88 66C80 66 72 66 64 67C58 68 52 70 48 74` +
      `C46 62 45 54 46 44C50 22 72 6 100 6Z`;
    return `<g class="hair-front">${hairMass(`<path d="${d}"/>${sideLong}`, h, 2.9)}
      ${strand('M64 24C58 38 55 52 56 66', h.light, 2.4, '.26')}
      ${strand('M78 18C72 32 70 46 71 58', h.light, 1.8, '.18')}
      ${strand('M136 24C142 38 145 52 144 66', h.light, 2.4, '.26')}
      ${strand('M122 18C128 32 130 46 129 58', h.light, 1.8, '.18')}
      ${strand('M50 82C47 102 47 120 50 136', h.shade, 1.6, '.16')}
      ${strand('M150 82C153 102 153 120 150 136', h.shade, 1.6, '.16')}</g>`;
  }

  /* 남자 4종 */
  function boyHairBack(style, h) {
    if (style === 'perm') {
      const blobs = `
        <circle cx="58" cy="52" r="15"/><circle cx="142" cy="52" r="15"/>
        <circle cx="52" cy="72" r="13"/><circle cx="148" cy="72" r="13"/>
        <circle cx="60" cy="90" r="12"/><circle cx="140" cy="90" r="12"/>
        <circle cx="100" cy="34" r="30"/>`;
      return `<g class="hair-back">${hairMass(blobs, h, 2.6)}
        ${strand('M53 60c-3 8-2 16 2 22', h.light, 1.9, '.22')}
        ${strand('M147 60c3 8 2 16-2 22', h.light, 1.9, '.22')}</g>`;
    }
    const shapes = `<ellipse cx="100" cy="50" rx="49" ry="34"/>
      <ellipse cx="54" cy="76" rx="8" ry="12"/><ellipse cx="146" cy="76" rx="8" ry="12"/>`;
    return `<g class="hair-back">${hairMass(shapes, h, 2.8)}</g>`;
  }

  function boyHairFront(style, h) {
    const burns = `<path d="M55 62C50 70 49 78 51 86C52 89 55 89 55.6 85C56.4 78 56 70 58 64Z"/><path d="M145 62C150 70 151 78 149 86C148 89 145 89 144.4 85C143.6 78 144 70 142 64Z"/>`;
    if (style === 'sleek') {
      /* 5:5 가르마 스트레이트 */
      const d = `M100 6C130 6 152 24 154 52C155 62 154 70 152 74` +
        `C144 67 134 63 124 63C116 63 108 64 100 64C92 64 84 63 76 63C66 63 56 66 48 71` +
        `C46 64 45 54 46 44C50 22 72 6 100 6Z`;
      return `<g class="hair-front">${hairMass(`<path d="${d}"/>${burns}` , h, 2.9)}
        ${strand('M100 12V58', h.shade, 2, '.38')}
        ${strand('M62 26C56 40 53 54 54 66', h.light, 2.2, '.24')}
        ${strand('M138 26C144 40 147 54 146 66', h.light, 2.2, '.24')}
        ${strand('M74 22C68 36 66 50 67 62', h.shade, 1.4, '.14')}
        ${strand('M126 22C132 36 134 50 133 62', h.shade, 1.4, '.14')}</g>`;
    }
    if (style === 'dandy') {
      /* 부드러운 댄디 앞머리 */
      const d = `M100 6C130 6 152 24 154 52C155 62 154 70 152 74` +
        `C146 66 138 63 130 62C122 61 114 62 106 63C103 64 101 64 100 64` +
        `C98 63 94 62 88 62C80 62 72 64 64 65C58 66 52 67 48 71` +
        `C46 63 45 54 46 44C50 22 72 6 100 6Z`;
      return `<g class="hair-front">${hairMass(`<path d="${d}"/>${burns}` , h, 2.9)}
        ${strand('M64 28C58 42 55 56 56 66', h.light, 2.3, '.24')}
        ${strand('M136 28C142 42 145 56 144 66', h.light, 2.3, '.24')}
        ${strand('M100 14C100 26 100 40 100 52', h.shade, 1.5, '.16')}
        ${strand('M78 22C73 34 71 46 72 56', h.shade, 1.5, '.14')}
        ${strand('M122 22C127 34 129 46 128 56', h.shade, 1.5, '.14')}</g>`;
    }
    if (style === 'perm') {
      /* 몽글몽글 덮은 펌 */
      const curls = `
        <path d="M100 6C130 6 152 24 154 52C155 64 154 72 152 78C149 72 145 68 140 67C135 66 131 69 127 71C123 73 119 72 115 69C111 66 106 66 100 68C94 66 89 66 85 69C81 72 77 73 73 71C69 69 65 66 60 67C55 68 51 72 48 78C46 68 45 56 46 52C48 24 70 6 100 6Z"/>
        <circle cx="54" cy="64" r="8.5"/><circle cx="146" cy="64" r="8.5"/>
        <circle cx="49" cy="80" r="6.5"/><circle cx="151" cy="80" r="6.5"/>
        <circle cx="62" cy="76" r="7"/><circle cx="138" cy="76" r="7"/>
        <circle cx="76" cy="73" r="7"/><circle cx="124" cy="73" r="7"/>
        <circle cx="88" cy="71" r="7"/><circle cx="112" cy="71" r="7"/>
        <circle cx="100" cy="70" r="7.5"/>`;
      return `<g class="hair-front">${hairMass(curls, h, 2.6)}
        ${strand('M64 24c-6 6-9 14-9 22', h.light, 2, '.22')}
        ${strand('M136 24c6 6 9 14 9 22', h.light, 2, '.22')}
        ${strand('M100 14c-4 8-4 16 0 22', h.shade, 1.5, '.18')}</g>`;
    }
    /* wave — 가르마 푹신 웨이브 (메인) */
    const d = `M100 6C131 6 153 24 155 52C156 62 155 72 152 78` +
      `C150 74 146 70 141 68` +
      `C134 65 128 64 120 63` +
      `C110 62 100 61 90 61` +
      `C80 61 70 62 62 64` +
      `C56 65 51 67 48 70` +
      `C46 60 45 52 46 44C50 22 72 6 100 6Z`;
    return `<g class="hair-front">${hairMass(`<path d="${d}"/>${burns}`, h, 2.9)}
      ${strand('M62 26C56 40 53 54 54 66', h.light, 2.4, '.26')}
      ${strand('M78 18C72 30 69 42 70 54', h.light, 1.8, '.18')}
      ${strand('M138 32C143 42 146 52 145 62', h.light, 2.1, '.24')}
      ${strand('M100 14C92 22 86 30 82 38', h.shade, 1.7, '.18')}
      ${strand('M126 30C132 42 134 52 133 62', h.shade, 1.5, '.14')}</g>`;
  }

  /* ---------------- 패턴 ---------------- */
  function bearFace(x, y, s, col) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}">
      <circle cx="-4.6" cy="-4.4" r="2.6"/><circle cx="4.6" cy="-4.4" r="2.6"/>
      <circle cx="0" cy="0" r="5.6"/></g>`;
  }
  function patternFor(kind, p, gender) {
    if (kind === 'check') {
      return `<g stroke="${p.pattern}" stroke-width="1.5" opacity=".72">
        <path d="M72 128v60M84 128v60M96 128v60M108 128v60M120 128v60M132 128v60"/>
        <path d="M66 134h68M66 146h68M66 158h68M66 170h68M66 182h68"/>
      </g>
      <g fill="${p.pattern}" opacity=".18">
        <rect x="72" y="134" width="12" height="12"/><rect x="96" y="146" width="12" height="12"/>
        <rect x="120" y="134" width="12" height="12"/><rect x="84" y="158" width="12" height="12"/>
        <rect x="108" y="170" width="12" height="12"/><rect x="72" y="182" width="12" height="12"/></g>`;
    }
    if (kind === 'moon') {
      return `<g fill="${p.pattern}" opacity=".95">
        <path d="M80 138l1.9 4.4 4.4 1.9-4.4 1.9-1.9 4.4-1.9-4.4-4.4-1.9 4.4-1.9Z"/>
        <path d="M118 148l1.5 3.4 3.4 1.5-3.4 1.5-1.5 3.4-1.5-3.4-3.4-1.5 3.4-1.5Z"/>
        <path d="M104 166l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3Z"/>
        <path d="M76 172l1.1 2.6 2.6 1.1-2.6 1.1-1.1 2.6-1.1-2.6-2.6-1.1 2.6-1.1Z"/>
        <path d="M122 130c-5.4 0-9.4 4-9.4 9.4s4 9.4 9.4 9.4c-9.4 0-9.4-18.8 0-18.8Z" opacity=".75"/>
        <path d="M86 158c-4 0-7 3-7 7s3 7 7 7c-7 0-7-14 0-14Z" opacity=".65"/></g>`;
    }
    if (kind === 'bear') {
      return `<g opacity=".92">
        ${bearFace(80, 138, 1, p.pattern)}${bearFace(120, 150, 1.15, p.pattern)}
        ${bearFace(84, 168, .9, p.pattern)}${bearFace(116, 178, 1, p.pattern)}
        ${bearFace(100, 152, .8, p.pattern)}</g>`;
    }
    if (kind === 'bunny') {
      return `<g>
        <g fill="${p.pattern}" opacity=".96">
          ${bunnyFace(80, 140, 1, p.pattern)}
          ${bunnyFace(119, 158, 1.1, p.pattern)}
          ${bunnyFace(86, 174, .85, p.pattern)}
        </g>
        <g fill="#f6b9cb" opacity=".85">
          <path d="M104 134q-5.4-3.4-6.6 1.6 3 3 6.6 1Z"/>
          <path d="M106 134q5.4-3.4 6.6 1.6-3 3-6.6 1Z"/>
          <circle cx="105" cy="136" r="1.6"/>
          <path d="M114 180q-5-3-6 1.4 2.8 2.6 6 1Z"/>
          <path d="M116 180q5-3 6 1.4-2.8 2.6-6 1Z"/>
          <circle cx="115" cy="181.8" r="1.4"/></g></g>`;
    }
    if (kind === 'cherry') {
      return `<g>
        <g fill="${p.pattern}" opacity=".95">
          <circle cx="80" cy="150" r="4.4"/><circle cx="88" cy="156" r="4"/>
          <circle cx="120" cy="140" r="3.8"/><circle cx="126" cy="147" r="4.2"/>
          <circle cx="104" cy="172" r="3.6"/>
        </g>
        <g stroke="#7f9b6a" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9">
          <path d="M80 146c2-4 5-6 9-6"/><path d="M88 152c1-4 3-6 6-7"/>
          <path d="M120 136c2-4 5-6 9-5"/><path d="M104 168c1-4 3-6 6-7"/></g>
        <g fill="${p.pattern}" opacity=".55">
          <path d="M96 140q-3-1.6-3.6 1 .6 3 3.6 1.4Z"/><path d="M98 140q3-1.6 3.6 1-.6 3-3.6 1.4Z"/>
          <path d="M112 164q-3-1.6-3.6 1 .6 3 3.6 1.4Z"/><path d="M114 164q3-1.6 3.6 1-.6 3-3.6 1.4Z"/></g></g>`;
    }
    return '';
  }
  function bunnyFace(x, y, s, col) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="-3.4" cy="-6" rx="1.9" ry="4.4" transform="rotate(-12 -3.4 -6)"/>
      <ellipse cx="3.4" cy="-6" rx="1.9" ry="4.4" transform="rotate(12 3.4 -6)"/>
      <circle cx="0" cy="0" r="5"/></g>`;
  }

  /* ---------------- 슬리퍼 ---------------- */
  function slipper(cx, cy, set, rabbit) {
    const base = rabbit
      ? `<ellipse cx="${cx}" cy="${cy}" rx="10.4" ry="7.4"/>
         <ellipse cx="${cx - 5.4}" cy="${cy - 9}" rx="2.7" ry="6.6" transform="rotate(-10 ${cx - 5.4} ${cy - 9})"/>
         <ellipse cx="${cx + 5.4}" cy="${cy - 9}" rx="2.7" ry="6.6" transform="rotate(10 ${cx + 5.4} ${cy - 9})"/>`
      : `<ellipse cx="${cx}" cy="${cy}" rx="10.6" ry="7.4"/>
         <circle cx="${cx - 7.4}" cy="${cy - 6.6}" r="4.4"/>
         <circle cx="${cx + 7.4}" cy="${cy - 6.6}" r="4.4"/>`;
    const inner = rabbit
      ? `<ellipse cx="${cx - 5.4}" cy="${cy - 9}" rx="1.2" ry="3.8" fill="${set.shoeFace}" opacity=".95" transform="rotate(-10 ${cx - 5.4} ${cy - 9})"/>
         <ellipse cx="${cx + 5.4}" cy="${cy - 9}" rx="1.2" ry="3.8" fill="${set.shoeFace}" opacity=".95" transform="rotate(10 ${cx + 5.4} ${cy - 9})"/>`
      : `<circle cx="${cx - 7.4}" cy="${cy - 6.6}" r="2" fill="${set.shoeEar}"/>
         <circle cx="${cx + 7.4}" cy="${cy - 6.6}" r="2" fill="${set.shoeEar}"/>`;
    return `<g class="slipper">${outlined(base, set.shoe, INK, 2.4)}${inner}
      <ellipse cx="${cx}" cy="${cy + 0.6}" rx="5.4" ry="3.6" fill="${set.shoeFace}" opacity=".9"/>
      <circle cx="${cx - 2.2}" cy="${cy - 0.6}" r=".9" fill="#5b4048"/>
      <circle cx="${cx + 2.2}" cy="${cy - 0.6}" r=".9" fill="#5b4048"/>
      <path d="M${cx - 1.2} ${cy + 1.6}q1.2 1.1 2.4 0" stroke="#5b4048" stroke-width=".9" fill="none" stroke-linecap="round"/>
      <ellipse cx="${cx - 5}" cy="${cy + 1}" rx="1.7" ry="1.1" fill="#f08fa4" opacity=".5"/>
      <ellipse cx="${cx + 5}" cy="${cy + 1}" rx="1.7" ry="1.1" fill="#f08fa4" opacity=".5"/></g>`;
  }

  /* ---------------- 몸통 ---------------- */
  function renderBody(o, ctx) {
    const gender = o.gender === 'boy' ? 'boy' : 'girl';
    const list = OUTFIT[gender];
    const set = list[o.outfit] || list[Object.keys(list)[0]];
    const skin = SKIN[o.skin] || SKIN.peach;
    const id = ctx.id;
    const withLegs = o.legs !== false;
    const rabbit = gender === 'girl';
    const pat = patternFor(set.kind, set, gender);
    const pantsPat = '';

    const PANTS_D = 'M76 148H124V169C124 172.4 121 174 117.6 174H82.4C79 174 76 172.4 76 169Z';
    const pantsShapes = `<path d="${PANTS_D}"/>`;

    const legs = withLegs ? `
      <g class="leg leg-l" style="transform-origin:86px 172px">
        ${outlined(`<path d="M77.6 166h16.8v18.4c0 3.8-3.6 6.2-8.4 6.2s-8.4-2.4-8.4-6.2Z"/>`, set.pants, INK, 2.6)}
        <path d="M77.8 183h16.4" stroke="${set.pantsShade}" stroke-width="1.8" opacity=".5"/>
        <path d="M77.8 185.4h16.4" stroke="${set.pantsShade}" stroke-width="1.2" opacity=".3"/>
        ${slipper(86, 197, set, rabbit)}
      </g>
      <g class="leg leg-r" style="transform-origin:114px 172px">
        ${outlined(`<path d="M105.6 166h16.8v18.4c0 3.8-3.6 6.2-8.4 6.2s-8.4-2.4-8.4-6.2Z"/>`, set.pants, INK, 2.6)}
        <path d="M105.8 183h16.4" stroke="${set.pantsShade}" stroke-width="1.8" opacity=".5"/>
        <path d="M105.8 185.4h16.4" stroke="${set.pantsShade}" stroke-width="1.2" opacity=".3"/>
        ${slipper(114, 197, set, rabbit)}
      </g>` : '';

    /* 팔 */
    const armShape = `<path d="M80 115C71 118.6 65 126.6 63.6 136.6C62.4 144.6 63.4 151.6 65.2 156.6C66.6 160.6 70.4 160 71.2 156C72.2 151 71 145.6 71.8 139.6C72.6 133.2 75.6 127.8 81 124.6Z"/>`;
    const hand = (x, y) => `<g>
      <ellipse cx="${x}" cy="${y}" rx="7.4" ry="7" fill="${skin.base}"/>
      <ellipse cx="${x + 5.8}" cy="${y - 2.4}" rx="2.2" ry="3.2" fill="${skin.base}" transform="rotate(-28 ${x + 5.8} ${y - 2.4})"/>
      <ellipse cx="${x - 1}" cy="${y + 2.6}" rx="3.4" ry="2.4" fill="${skin.shade}" opacity=".35"/></g>`;

    const leftArm = `<g class="arm arm-l" style="transform-origin:79px 116px">
      ${outlined(armShape, set.fill, INK, 2.6)}
      <path d="M64.6 138c-1.4 6-1 11.6 1 16.4" stroke="${set.deep}" stroke-width="1.4" fill="none" opacity=".3"/>
      <ellipse cx="67.4" cy="157.6" rx="6" ry="4" fill="${set.cuff}" transform="rotate(-16 67.4 157.6)"/>
      ${outlined(`<ellipse cx="67.6" cy="164.4" rx="7.2" ry="6.8"/>`, skin.base, INK, 2.6)}
      <ellipse cx="71" cy="161.2" rx="1.9" ry="2.8" fill="${skin.base}" transform="rotate(-30 71 161.2)"/>
      <path d="M64 166.4q3 2.2 6 0.4" stroke="${skin.line}" stroke-width="1.1" fill="none" opacity=".5" stroke-linecap="round"/>
    </g>`;
    const rightArm = `<g class="arm arm-r" style="transform-origin:121px 116px">
      <g transform="translate(200 0) scale(-1 1)">
        ${outlined(armShape, set.fill, INK, 2.6)}
        <path d="M64.6 138c-1.4 6-1 11.6 1 16.4" stroke="${set.deep}" stroke-width="1.4" fill="none" opacity=".3"/>
        <ellipse cx="67.4" cy="157.6" rx="6" ry="4" fill="${set.cuff}" transform="rotate(-16 67.4 157.6)"/>
        ${outlined(`<ellipse cx="67.6" cy="164.4" rx="7.2" ry="6.8"/>`, skin.base, INK, 2.6)}
        <ellipse cx="71" cy="161.2" rx="1.9" ry="2.8" fill="${skin.base}" transform="rotate(-30 71 161.2)"/>
        <path d="M64 166.4q3 2.2 6 0.4" stroke="${skin.line}" stroke-width="1.1" fill="none" opacity=".5" stroke-linecap="round"/>
      </g>
    </g>`;

    /* 깃 · 단추 */
    const collar = `<g class="collar">
      <path d="M100 111.2L91.8 110.6C90 110.5 89.4 111.8 90.4 113.2L95.2 118.6L100 121.4Z" fill="${set.cuff}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M100 111.2L108.2 110.6C110 110.5 110.6 111.8 109.6 113.2L104.8 118.6L100 121.4Z" fill="${set.cuff}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M100 121.4v48" stroke="${set.deep}" stroke-width="1.2" opacity=".4"/>
      ${[131, 143, 155, 167].map((y) => `<circle cx="100" cy="${y}" r="1.9" fill="${set.cuff}" stroke="${INK}" stroke-width=".8"/>`).join('')}
      ${set.ribbon ? `<g class="ribbon">
        <path d="M95 114q-7.6-4.6-9.4 1.4 4.4 4.8 9.4 1.4Z" fill="${set.ribbon}"/>
        <path d="M105 114q7.6-4.6 9.4 1.4-4.4 4.8-9.4 1.4Z" fill="${set.ribbon}"/>
        <path d="M95 114q-3.8-2.2-5.6-.4" stroke="#f9d6dd" stroke-width="1.2" fill="none"/>
        <path d="M105 114q3.8-2.2 5.6-.4" stroke="#f9d6dd" stroke-width="1.2" fill="none"/>
        <circle cx="100" cy="115.6" r="2.7" fill="${set.ribbon}" stroke="${INK}" stroke-width=".8"/></g>` : ''}
    </g>`;

    return `<defs>
        <clipPath id="${id}bodyclip"><path d="${TORSO}"/></clipPath>
        <clipPath id="${id}pantsclip"><path d="${PANTS_D}"/></clipPath>
      </defs>
      <g class="trousers">${outlined(pantsShapes, set.pants, INK, 2.8)}
        <g clip-path="url(#${id}pantsclip)">
          <path d="M69 166h62v12H69Z" fill="${set.pantsShade}" opacity=".4"/>
          ${pantsPat}
          ${set.kind === 'check' ? `<g stroke="${set.pattern}" stroke-width="1.3" opacity=".5"><path d="M76 158v32M88 158v32M100 158v32M112 158v32M124 158v32"/><path d="M66 170h68"/></g>` : ''}
        </g>
      </g>
      ${legs}
      <g class="body">
        ${outlined(`<path d="${TORSO}"/>`, set.fill, INK, 2.9)}
        <g clip-path="url(#${id}bodyclip)">
          ${pat}
          <path d="M70 118h60v8H70Z" fill="${set.fill2}" opacity=".35"/>
          <path d="M70 170h60v8H70Z" fill="${set.fill2}" opacity=".4"/>
          <ellipse cx="100" cy="162" rx="26" ry="15" fill="${set.fill2}" opacity=".22"/>
          <path d="M76 124c-2 14-2 34 0 52" stroke="${set.deep}" stroke-width="1.3" fill="none" opacity=".14"/>
          <path d="M124 124c2 14 2 34 0 52" stroke="${set.deep}" stroke-width="1.3" fill="none" opacity=".14"/>
        </g>
        <path d="M71 172.6c19 1.8 39 1.8 58 0" stroke="${set.deep}" stroke-width="1.4" fill="none" opacity=".4"/>
        ${collar}
        ${leftArm}${rightArm}
        <path d="M84 171.4c5 1.4 10 1.4 15 0M101 171.4c5 1.4 10 1.4 15 0" stroke="${set.deep}" stroke-width="1.2" fill="none" opacity=".2"/>
      </g>`;
  }

  /* ---------------- 눈물 ---------------- */
  const TEARS = `
    <ellipse class="tear t1" cx="81" cy="93" rx="3.2" ry="5" fill="#cfe8ff"/>
    <ellipse class="tear t2" cx="119" cy="94" rx="3" ry="4.8" fill="#cfe8ff"/>
    <ellipse class="tear t3" cx="77" cy="97" rx="2.4" ry="3.6" fill="#cfe8ff"/>
    <ellipse class="tear t4" cx="123" cy="92" rx="2.2" ry="3.2" fill="#cfe8ff"/>
    <circle class="tear-shine" cx="80" cy="91" r="1" fill="#ffffff" opacity=".85"/>
    <circle class="tear-shine" cx="118" cy="92" r=".9" fill="#ffffff" opacity=".85"/>`;

  /* ---------------- 전체 ---------------- */
  function characterInner(o, ctx, opts) {
    const hair = HAIR[o.hairColor] || HAIR.chestnut;
    const skin = SKIN[o.skin] || SKIN.peach;
    const eyes = o.eyes || 'awake';
    const mood = o.mood || 'awake';
    const boy = o.gender === 'boy';
    const style = boy
      ? (BOY_STYLES.includes(o.hairStyle) ? o.hairStyle : BOY_STYLES[0])
      : (GIRL_STYLES.includes(o.hairStyle) ? o.hairStyle : GIRL_STYLES[0]);
    const isAsleep = mood === 'sleep';
    const isCry = mood === 'cry';
    const isWipe = mood === 'wipe';
    const isCalm = mood === 'calm';
    const eyeKind = isCry ? 'cry'
      : isAsleep ? 'sleep'
        : mood === 'happy' ? 'happy'
          : isCalm ? 'calm'
            : isWipe ? 'sleepy' : eyes;
    const mouthKind = isAsleep ? 'sleep'
      : mood === 'happy' ? 'happy'
        : isCry ? 'cry'
          : isCalm ? 'calm'
            : isWipe ? 'sniff' : (eyes === 'awake' ? 'awake' : eyes);
    const headOnly = !!opts.headOnly;
    const blush = o.blush === undefined ? true : o.blush !== false;
    const blushOp = (mood === 'happy' || eyes === 'happy') ? '.62' : (eyes === 'sparkle' ? '.5' : '.45');

    return `${headOnly ? '' : girlOrBoyHairBack(style, hair, boy)}
      ${headOnly ? '' : renderBody(o, ctx)}
      <g class="head">
        <g class="ears">
          <ellipse cx="55.4" cy="80" rx="5.6" ry="7.6" fill="${skin.base}" stroke="${INK}" stroke-width="2.2"/>
          <ellipse cx="144.6" cy="80" rx="5.6" ry="7.6" fill="${skin.base}" stroke="${INK}" stroke-width="2.2"/>
          <path d="M56 78.4q1.6 2.4 0 4.4" stroke="${skin.line}" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>
          <path d="M144 78.4q-1.6 2.4 0 4.4" stroke="${skin.line}" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>
        </g>
        <path d="${HEAD}" fill="${skin.base}" stroke="${INK}" stroke-width="2.9"/>
        <path d="${HEAD}" fill="none" stroke="${INK}" stroke-width="2.9" stroke-linejoin="round" opacity="0"/>
        <g>
          <ellipse cx="100" cy="52" rx="30" ry="16" fill="${skin.hi}" opacity=".35"/>
          <ellipse cx="100" cy="95" rx="24" ry="13" fill="${skin.hi}" opacity=".25"/>
          <path d="M58 74c1.6 14 8 26 18 33-4 .6-9-1.4-12-5-5-6-7.4-18-6-28Z" fill="${skin.shade}" opacity=".28"/>
          <path d="M142 74c-1.6 14-8 26-18 33 4 .6 9-1.4 12-5 5-6 7.4-18 6-28Z" fill="${skin.shade}" opacity=".28"/>
          <ellipse cx="100" cy="66" rx="32" ry="11" fill="${skin.shade}" opacity=".16"/>
          <path d="M56 62Q78 76 100 70Q122 76 144 62" stroke="${skin.shade}" stroke-width="7" fill="none" opacity=".16" stroke-linecap="round"/>
        </g>
        ${headOnly ? '' : renderEyes(ctx, eyeKind, boy, hair)}
        ${headOnly ? '' : `<path d="M98.4 92.6q1.8 2.2 3.6 .2" stroke="${skin.line}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".55"/>`}
        ${headOnly ? '' : renderMouth(mouthKind, boy)}
        ${!headOnly && blush ? `<g class="blush" opacity="${blushOp}">
          <ellipse cx="69" cy="96.6" rx="9.6" ry="5.6" fill="url(#${ctx.id}blush)"/>
          <ellipse cx="131" cy="96.6" rx="9.6" ry="5.6" fill="url(#${ctx.id}blush)"/>
          ${boy ? '' : `<path d="M64.4 94.6l-1.6 3M69 94l-1.6 3.2M73.6 94.4l-1.6 3" stroke="#e58fa2" stroke-width="1" opacity=".45" stroke-linecap="round"/>`}
        </g>` : ''}
        ${isCry ? `<g class="tears">${TEARS}</g>` : ''}
        ${girlOrBoyHairFront(style, hair, boy)}
        ${isWipe ? `<g class="wipe-hand" transform="rotate(-12 132 92)">
          <ellipse cx="131" cy="93" rx="8" ry="6.6" fill="${skin.base}" stroke="${INK}" stroke-width="2.2"/>
          <path d="M137 99c4.4 2 6 4.4 5 8" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".5"/>
        </g>` : ''}
      </g>`;
  }
  function girlOrBoyHairBack(style, hair, boy) {
    return boy ? boyHairBack(style, hair) : girlHairBack(style, hair);
  }
  function girlOrBoyHairFront(style, hair, boy) {
    return boy ? boyHairFront(style, hair) : girlHairFront(style, hair);
  }

  function defs(ctx, skin) {
    return `<defs>
      <linearGradient id="${ctx.id}iris" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3b2849"/>
        <stop offset=".42" stop-color="#5b3a60"/>
        <stop offset=".76" stop-color="#8b5a53"/>
        <stop offset="1" stop-color="#bd8867"/>
      </linearGradient>
      <radialGradient id="${ctx.id}blush" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#f08fa2" stop-opacity=".85"/>
        <stop offset=".62" stop-color="#f4a1ae" stop-opacity=".45"/>
        <stop offset="1" stop-color="#f7b3bd" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${ctx.id}glow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff3d0" stop-opacity=".45"/>
        <stop offset="1" stop-color="#fff3d0" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="${ctx.id}lidlL">
        <rect x="${EYE_L - 13}" y="${EYE_Y - 4.2}" width="26" height="22"/>
      </clipPath>
      <clipPath id="${ctx.id}lidlR">
        <rect x="${EYE_R - 13}" y="${EYE_Y - 4.2}" width="26" height="22"/>
      </clipPath>
      <linearGradient id="${ctx.id}fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${skin.shade}" stop-opacity=".6"/>
        <stop offset="1" stop-color="${skin.shade}" stop-opacity="0"/>
      </linearGradient>
    </defs>`;
  }

  function renderCharacter(o) {
    o = o || {};
    const ctx = { id: 'c' + (++uid) };
    const skin = SKIN[o.skin] || SKIN.peach;
    const mood = o.mood || 'awake';
    const gender = o.gender === 'boy' ? 'boy' : 'girl';
    return `<svg class="char char-${mood} char-${gender}" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="달빛 친구">
      ${defs(ctx, skin)}
      ${o.halo ? `<circle cx="100" cy="104" r="98" fill="url(#${ctx.id}glow)"/>` : ''}
      ${characterInner(o, ctx, {})}
      ${mood === 'happy' || mood === 'calm' ? `<g class="sparkle">
        <path d="M154 62l2.4 5.4 5.4 2.4-5.4 2.4-2.4 5.4-2.4-5.4-5.4-2.4 5.4-2.4Z" fill="#f9dc9f"/>
        <path d="M40 88l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8Z" fill="#f9dc9f" opacity=".85"/>
      </g>` : ''}
      ${o.eyes === 'sparkle' && mood === 'awake' ? `<g class="sparkle">
        <path d="M150 60l2 4.4 4.4 2-4.4 2-2 4.4-2-4.4-4.4-2 4.4-2Z" fill="#f9dc9f" opacity=".9"/>
        <path d="M46 100l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4Z" fill="#f9dc9f" opacity=".8"/>
      </g>` : ''}
    </svg>`;
  }

  /* ---------------- 커스터마이저 썸네일 ---------------- */
  function hairThumb(gender, style, hairColor, skinTone) {
    const o = { gender, hairStyle: style, hairColor, skin: skinTone, mood: 'awake' };
    const ctx = { id: 'h' + (++uid) };
    const skin = SKIN[skinTone] || SKIN.peach;
    const boy = gender === 'boy';
    const st = boy
      ? (BOY_STYLES.includes(style) ? style : BOY_STYLES[0])
      : (GIRL_STYLES.includes(style) ? style : GIRL_STYLES[0]);
    const hair = HAIR[hairColor] || HAIR.chestnut;
    return `<svg class="thumb thumb-hair" viewBox="38 -2 124 124" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${defs(ctx, skin)}
      ${girlOrBoyHairBack(st, hair, boy)}
      <path d="${HEAD}" fill="${skin.base}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M60 76c1.6 12 7 22 16 28-4 .6-8-1.2-11-4.6-4.6-5.6-6.6-15-5-23.4Z" fill="${skin.shade}" opacity=".26"/>
      <path d="M140 76c-1.6 12-7 22-16 28 4 .6 8-1.2 11-4.6 4.6-5.6 6.6-15 5-23.4Z" fill="${skin.shade}" opacity=".26"/>
      <g stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round">
        <path d="M74 83q6 4.2 12 0"/><path d="M114 83q6 4.2 12 0"/>
      </g>
      <ellipse cx="70" cy="96" rx="8" ry="4.6" fill="#f0929f" opacity=".45"/>
      <ellipse cx="130" cy="96" rx="8" ry="4.6" fill="#f0929f" opacity=".45"/>
      <path d="M97 104q3 4 6 0" stroke="${MOUTH}" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${girlOrBoyHairFront(st, hair, boy)}
    </svg>`;
  }

  function outfitThumb(gender, outfitKey, skinTone) {
    const ctx = { id: 'o' + (++uid) };
    const g = gender === 'boy' ? 'boy' : 'girl';
    const o = { gender: g, outfit: outfitKey, skin: skinTone, legs: true };
    const skin = SKIN[skinTone] || SKIN.peach;
    return `<svg class="thumb thumb-outfit" viewBox="50 106 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${defs(ctx, skin)}
      ${renderBody(o, ctx)}
    </svg>`;
  }

  /* ---------------- 기분 얼굴 (아이콘) ---------------- */
  const MOOD_FACE = {
    joy:    { bg: '#f8dfc0', line: '#a97c58' },
    calm:   { bg: '#ddd2f7', line: '#7f6bab' },
    tired:  { bg: '#cbdcf3', line: '#6d86a8' },
    sad:    { bg: '#cbd7ee', line: '#6a7ea6' },
    anxious:{ bg: '#c8ead9', line: '#5f9583' },
    angry:  { bg: '#f6cbd2', line: '#b26f7f' }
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
     책상 씬 — 옆모습으로 앉아 끄적이는 치비 (viewBox 0 0 360 173)
     ============================================================ */
  function deskScene(o) {
    o = o || {};
    const boy = o.gender === 'boy';
    const gender = boy ? 'boy' : 'girl';
    const set = (OUTFIT[gender][o.outfit] || OUTFIT[gender][Object.keys(OUTFIT[gender])[0]]);
    const skin = SKIN[o.skin] || SKIN.peach;
    const hair = HAIR[o.hairColor] || HAIR.chestnut;
    const style = boy
      ? (BOY_STYLES.includes(o.hairStyle) ? o.hairStyle : BOY_STYLES[0])
      : (GIRL_STYLES.includes(o.hairStyle) ? o.hairStyle : GIRL_STYLES[0]);
    const cid = 'dk' + (++uid);
    const line = INK;
    const wood = { top: '#cda078', top2: '#bb8b60', face: '#a97a4f', deep: '#7d5535', line: '#6b4630' };
    const cushion = boy
      ? { base: '#a9bde6', shade: '#93a9da', face: '#cbd8f4', inner: '#8fa6d6' }
      : { base: '#f4c8d5', shade: '#e5abbd', face: '#fce3ea', inner: '#e5abbd' };

    /* ---------- 옆모습 머리 ---------- */
    const FACE = 'M124 21C147 21 160 34 161 53C161.6 58 161 61 159 63C161.6 65 161.6 68 159.4 69.4C157.4 70.6 155.4 70 154.4 72C153.4 74 152.4 77 149 79C145.6 81.4 140 82.4 135 81.6C117 79.4 103.4 69 103.4 52C103.4 34 108 21 124 21Z';

    /* ---------- 옆모습 헤어 ---------- */
    const BLOB = 'M122 5C151 5 167 23 167 49C167 73 158 92 143 100C129 107 105 104 94 94C81 83 75 66 77 49C79 25 93 5 122 5Z';
    let hairBack = '';
    let hairExtra = '';
    let fringe = 'M144 28C157 32 165 42 164 54C159 51 152 44 147 34Z';
    if (boy) {
      if (style === 'perm') {
        hairExtra = `<circle cx="96" cy="20" r="16"/><circle cx="118" cy="6" r="15"/><circle cx="142" cy="12" r="12"/>
          <circle cx="82" cy="46" r="13"/><circle cx="88" cy="72" r="11"/><circle cx="104" cy="94" r="9"/>
          <circle cx="160" cy="30" r="8"/>`;
        fringe = `<circle cx="152" cy="40" r="9"/><circle cx="146" cy="50" r="8"/><circle cx="138" cy="32" r="9"/>`;
      } else if (style === 'sleek') {
        fringe = '';
      } else if (style === 'dandy') {
        fringe = `<path d="M142 26C155 31 163 40 162 50C155 47 147 38 142 28Z"/>`;
      } else {
        hairExtra = `<circle cx="98" cy="18" r="15"/><circle cx="120" cy="5" r="14"/><circle cx="142" cy="11" r="11"/>`;
        fringe = `<path d="M141 24C156 27 167 38 166 50C157 47 146 34 141 26Z"/>`;
      }
    } else {
      if (style === 'bun') {
        hairBack = `<path d="M88 54C78 74 76 94 83 106C90 116 103 113 105 100C107 86 102 70 104 56Z"/>`;
        hairExtra = `<circle cx="112" cy="14" r="9"/><circle cx="128" cy="2" r="13"/>`;
        fringe = `<path d="M142 26C155 30 164 42 162 54C155 51 147 40 142 28Z"/>
          <path d="M118 14q12 4 22-2" stroke="#f2b9c8" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      } else if (style === 'straight') {
        hairBack = `<path d="M92 52C76 82 68 114 70 144C70.6 152 86 154 88 144C90 116 92 86 100 58Z"/>
          <path d="M104 58C96 90 92 120 92 148C92 155 104 156 105 148C107 120 110 88 114 60Z" opacity=".95"/>`;
        fringe = `<path d="M143 28C154 34 160 44 158 54C152 51 147 40 143 30Z"/>`;
      } else if (style === 'short') {
        hairBack = `<path d="M90 56C78 74 73 94 76 110C79 120 94 120 96 108C98 94 98 76 102 60Z"/>`;
        fringe = `<path d="M143 28C154 34 160 44 158 54C152 51 147 40 143 30Z"/>`;
      } else {
        hairBack = `<path d="M90 52C76 80 68 106 70 126C71 138 66 148 63 156C60 164 76 168 80 160C86 150 84 138 86 128C90 110 94 84 100 58Z"/>
          <path d="M106 62C98 92 94 118 96 136C97 146 92 154 90 160C88 166 102 168 104 160C107 148 106 132 108 116C110 96 112 76 116 60Z" opacity=".92"/>`;
        fringe = `<path d="M142 24C156 30 165 42 163 54C155 51 147 36 142 26Z"/>`;
      }
    }
    const hairShape = BLOB + hairExtra;
    const hairLine = fringe;

    const TORSO = 'M126 88C140 88 149 97 150 109C151 119 147 128 139 132L105 135C95 135 89 129 90 121C91 109 97 96 109 91Z';
    const LEG = 'M104 124C118 124 132 127 140 131C146 134 145 142 138 143C128 144 112 142 102 139Z';
    const SHIN = 'M134 134C140 136 144 142 144 150C144 156 138 159 132 157C127 155 126 148 127 142Z';

    return `<svg class="desk-art" viewBox="0 0 360 173" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="책상에서 끄적이는 달빛 친구">
      <defs>
        <linearGradient id="${cid}wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3a2e63"/><stop offset=".6" stop-color="#2d2450"/><stop offset="1" stop-color="#251e42"/>
        </linearGradient>
        <radialGradient id="${cid}lamp" cx=".5" cy=".45" r=".5">
          <stop offset="0" stop-color="#ffe9bd" stop-opacity=".95"/>
          <stop offset=".42" stop-color="#ffd894" stop-opacity=".4"/>
          <stop offset="1" stop-color="#ffd894" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${cid}cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe3ac" stop-opacity=".34"/><stop offset="1" stop-color="#ffe3ac" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${cid}wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${wood.top}"/><stop offset="1" stop-color="${wood.face}"/>
        </linearGradient>
        <linearGradient id="${cid}iris" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3b2849"/><stop offset=".42" stop-color="#5b3a60"/>
          <stop offset=".76" stop-color="#8b5a53"/><stop offset="1" stop-color="#bd8867"/>
        </linearGradient>
        <clipPath id="${cid}bodyclip"><path d="${TORSO}"/></clipPath>
      </defs>

      <rect width="360" height="173" fill="url(#${cid}wall)"/>
      <circle cx="300" cy="70" r="92" fill="url(#${cid}lamp)" opacity=".5"/>
      <g fill="#f6e6c4" opacity=".5">
        <path d="m34 28 1.6 3.6 3.6 1.6-3.6 1.6L34 38l-1.6-3.6-3.6-1.6 3.6-1.6Z"/>
        <circle cx="62" cy="48" r="1.2"/><circle cx="24" cy="58" r="1"/>
        <path d="m340 30 1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2Z" opacity=".7"/>
        <circle cx="120" cy="14" r="1.1" opacity=".8"/><circle cx="210" cy="20" r="1" opacity=".6"/>
      </g>
      <rect y="150" width="360" height="23" fill="#221b3a"/>

      <!-- ===== 의자 ===== -->
      <g class="chair">
        <path d="M46 58h20v82H46Z" fill="${wood.top2}" stroke="${wood.line}" stroke-width="2.4" rx="8"/>
        <path d="M52 64h7v70h-7Z" fill="#ffffff" opacity=".07"/>
        <path d="M40 132h92v12H40Z" fill="${wood.top}" stroke="${wood.line}" stroke-width="2.4" rx="4"/>
        <path d="M46 144 40 166M126 144l6 22" stroke="${wood.deep}" stroke-width="7" stroke-linecap="round"/>
        <path d="M58 148 48 166M118 148l8 18" stroke="${wood.face}" stroke-width="4" stroke-linecap="round" opacity=".7"/>
        <g class="cushion">
          <path d="M64 84C64 74 76 70 84 75C93 71 102 78 100 88C105 97 99 109 89 110C80 116 66 110 65 100C61 96 61 89 64 84Z"
                fill="${cushion.base}" stroke="${line}" stroke-width="2.4"/>
          <circle cx="75" cy="84" r="5" fill="${cushion.base}" stroke="${line}" stroke-width="2"/>
          <circle cx="93" cy="84" r="5" fill="${cushion.base}" stroke="${line}" stroke-width="2"/>
          <ellipse cx="84" cy="95" rx="7.6" ry="6.6" fill="${cushion.face}" stroke="${line}" stroke-width="1.6"/>
          <circle cx="81.2" cy="93.4" r="1.2" fill="#5b4048"/><circle cx="86.8" cy="93.4" r="1.2" fill="#5b4048"/>
          <path d="M82.6 96q1.4 1.2 2.8 0" stroke="#5b4048" stroke-width="1" fill="none" stroke-linecap="round"/>
          ${boy ? '' : `<path d="M84 88c-3.4-.4-5-3-4.6-6.4.4-3.2 3.8-4.8 6.6-3.6 2.8-1.6 6.2.2 6.4 3.4.2 3.2-1.8 5.6-4.8 6.4Z" fill="${cushion.base}" stroke="${line}" stroke-width="2"/>
             <ellipse cx="80" cy="80" rx="2.6" ry="5.4" fill="${cushion.base}" stroke="${line}" stroke-width="1.8" transform="rotate(-12 80 80)"/>
             <ellipse cx="88" cy="79" rx="2.6" ry="5.4" fill="${cushion.base}" stroke="${line}" stroke-width="1.8" transform="rotate(10 88 79)"/>`}
        </g>
      </g>

      <!-- ===== 캐릭터 ===== -->
      <g class="desk-figure">
        <g class="hair-back">${hairMass(hairBack, hair, 2.6)}</g>
        <g class="dk-legs">
          ${outlined(`<path d="${LEG}"/>`, set.pants, line, 2.4)}
          ${outlined(`<path d="${SHIN}"/>`, set.pants, line, 2.2)}
          <path d="M130 154h18c3.4 0 5.4 2.8 5.4 5.8 0 3.2-2.8 5.2-6.4 5.2h-12c-4.4 0-7-2.2-7-5.6 0-3.2 1.2-5.4 2-5.4Z"
                fill="${set.shoe}" stroke="${line}" stroke-width="2.2"/>
          <circle cx="133" cy="156.4" r="2.8" fill="${set.shoeEar}"/><circle cx="146" cy="155.6" r="2.8" fill="${set.shoeEar}"/>
          <ellipse cx="139" cy="162.4" rx="6.8" ry="3.8" fill="${set.shoeFace}"/>
          <circle cx="136.6" cy="161.2" r=".9" fill="#5b4048"/><circle cx="141.6" cy="161.2" r=".9" fill="#5b4048"/>
          <path d="M137.8 163.2q1.4 1.2 2.8 0" stroke="#5b4048" stroke-width=".9" fill="none" stroke-linecap="round"/>
        </g>
        <path d="M116 78h18v18h-18Z" fill="${skin.base}"/>
        <g class="body">
          ${outlined(`<path d="${TORSO}"/>`, set.fill, line, 2.8)}
          <g clip-path="url(#${cid}bodyclip)" opacity=".9">
            ${patternFor(set.kind, set, gender)}
          </g>
          <path d="M139 96C145 101 147 107 147 113" stroke="${set.deep}" stroke-width="1.4" fill="none" opacity=".3"/>
          <path d="M127 89c4.6 3.2 7 7 7.6 11.6" stroke="${set.cuff}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
          <circle cx="143" cy="104" r="1.9" fill="${set.cuff}" stroke="${line}" stroke-width=".8"/>
          <circle cx="144" cy="117" r="1.9" fill="${set.cuff}" stroke="${line}" stroke-width=".8"/>
        </g>
        <g class="head">
          <g class="hair-back">${outlined(hairBack, hair.base, hair.line, 2.6)}</g>
          ${outlined(hairShape, hair.base, hair.line, 2.7)}
          <ellipse cx="124" cy="66" rx="5.6" ry="7.4" fill="${skin.base}" stroke="${line}" stroke-width="2.2"/>
          <path d="M124 64.4q1.6 2.6 0 4.6" stroke="${skin.line}" stroke-width="1.2" fill="none" opacity=".5" stroke-linecap="round"/>
          <path d="M150 30C158 35 163 46 163 57C163 61 162 64 160 66C162 68 162 71 159.6 72.4C157.6 73.6 155.6 72.8 154.6 74.8C153.4 76.8 152.4 79 149 81C145.4 83.2 140 84 135 83C127 81.8 121 76 119 68C116 57 118 43 125 35C131 28 142 27 150 30Z"
                fill="${skin.base}" stroke="${line}" stroke-width="2.6"/>
          <path d="M118 62c1 10 7 18 16 21-4.6.6-9.4-1.6-12.6-5.4-4.4-5-5.4-12-3.4-15.6Z" fill="${skin.shade}" opacity=".22"/>
          <g class="face-awake"><g class="eye">
            <path d="${eyeShape(146, 56, 9.6, 11.8)}" fill="url(#${cid}iris)"/>
            <ellipse cx="146" cy="59.4" rx="4.5" ry="4.5" fill="#2b1c34" opacity=".8"/>
            <path d="${eyeShape(146, 56, 9.6, 11.8)}" fill="none" stroke="${line}" stroke-width="1.8"/>
            <path d="${LID(146, 56, 9.6, 11.8)}" fill="none" stroke="${line}" stroke-width="2.9" stroke-linecap="round"/>
            <circle cx="142.6" cy="52.4" r="3.5" fill="#fffaef"/>
            <circle cx="150.2" cy="61.4" r="1.6" fill="#fffaef" opacity=".95"/>
            <path d="M156 45.6q3-2 4.8-1" stroke="${line}" stroke-width="1.7" fill="none" stroke-linecap="round"/>
          </g></g>
          <ellipse cx="137" cy="69" rx="7.8" ry="4.4" fill="#f0929f" opacity=".42"/>
          <path d="M156 64q1.4 2 3.2 .6" stroke="${skin.line}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".55"/>
          <path d="M152.6 71.4q3 3 6 .4" stroke="${MOUTH}" stroke-width="2" fill="none" stroke-linecap="round"/>
          ${outlined(hairLine, hair.base, hair.line, 2.5)}
          <path d="M120 26C110 30 104 38 101 48" stroke="${hair.light}" stroke-width="2.2" fill="none" opacity=".24" stroke-linecap="round"/>
        </g>
      </g>

      <!-- ===== 책상 ===== -->
      <g class="desk">
        <path d="M146 114h214v9H146Z" fill="${wood.top}" stroke="${wood.line}" stroke-width="2.4" rx="3"/>
        <path d="M146 123h214v27H146Z" fill="url(#${cid}wood)" stroke="${wood.line}" stroke-width="2.4"/>
        <rect x="240" y="128" width="70" height="16" rx="3" fill="${wood.top2}" stroke="${wood.line}" stroke-width="1.8"/>
        <circle cx="275" cy="136" r="2.6" fill="${wood.deep}"/>
        <path d="M160 150h9v18h-9ZM338 150h9v18h-9Z" fill="${wood.face}" stroke="${wood.line}" stroke-width="2"/>
        <path d="M154 114h196" stroke="${wood.line}" stroke-width="1" opacity=".3"/>
      </g>

      <!-- ===== 종이 ===== -->
      <g class="paper" transform="rotate(-4 196 112)">
        <rect x="168" y="102" width="56" height="15" rx="2" fill="#fffaf0" stroke="#e2d3bb" stroke-width="1.4"/>
        <path d="M174 108h44M174 112h36" stroke="#e6dcc9" stroke-width="1.2" opacity=".9"/>
        <g class="scribble" fill="none" stroke="#6b5878" stroke-width="1.3" stroke-linecap="round" opacity=".8">
          <path d="M174 109c6-2 10 2 16 0s8 1 12-1"/>
          <path d="M175 112.6c5-1.6 9 1.4 14-.4"/>
        </g>
      </g>

      <!-- ===== 소품 ===== -->
      <g class="props">
        <g transform="translate(250 86)">
          <path d="M0 8h26v16c0 4.4-3.4 7-8.6 7h-8.8C3.4 31 0 28.4 0 24Z" fill="#f7ead4" stroke="${line}" stroke-width="2.2"/>
          <path d="M26 13h3.4c3 0 4.6 2 4.6 4.6s-1.6 4.6-4.6 4.6H26" stroke="${line}" stroke-width="2.4" fill="none"/>
          <ellipse cx="13" cy="17" rx="7.4" ry="6.4" fill="#fdf6ea"/>
          <circle cx="9.6" cy="14.4" r="2.6" fill="#f3dcbd"/><circle cx="16.4" cy="14.4" r="2.6" fill="#f3dcbd"/>
          <circle cx="10.4" cy="16.4" r="1" fill="#5b4048"/><circle cx="15.6" cy="16.4" r="1" fill="#5b4048"/>
          <path d="M11.6 19q1.4 1.2 2.8 0" stroke="#5b4048" stroke-width=".9" fill="none" stroke-linecap="round"/>
          <path d="M8 4c1.6-2.4 1.6-4-.2-6M15 3.4c1.6-2.4 1.6-4-.2-6" stroke="#e8dcc8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".75"/>
        </g>
        ${boy ? `
        <g transform="translate(288 92)">
          <rect x="0" y="17" width="36" height="8" rx="2" fill="#b9a8e0" stroke="${line}" stroke-width="1.8"/>
          <rect x="3" y="9" width="32" height="8" rx="2" fill="#e7d3b6" stroke="${line}" stroke-width="1.8"/>
          <rect x="1" y="1" width="34" height="8" rx="2" fill="#a9cdbd" stroke="${line}" stroke-width="1.8"/>
          <path d="M6 5h9M7 13h9M6 21h10" stroke="#ffffff" stroke-width="1.3" opacity=".5"/>
        </g>` : `
        <g transform="translate(262 82)">
          <ellipse cx="14" cy="26" rx="12" ry="8" fill="#fbeef2" stroke="${line}" stroke-width="2"/>
          <circle cx="14" cy="16" r="11" fill="#fbeef2" stroke="${line}" stroke-width="2"/>
          <ellipse cx="9" cy="2" rx="3.4" ry="7" fill="#fbeef2" stroke="${line}" stroke-width="2" transform="rotate(-8 9 2)"/>
          <ellipse cx="19" cy="2" rx="3.4" ry="7" fill="#fbeef2" stroke="${line}" stroke-width="2" transform="rotate(8 19 2)"/>
          <circle cx="10.6" cy="14.4" r="1.2" fill="#5b4048"/><circle cx="17.4" cy="14.4" r="1.2" fill="#5b4048"/>
          <path d="M12.6 17.4q1.4 1.2 2.8 0" stroke="#5b4048" stroke-width="1" fill="none" stroke-linecap="round"/>
          <ellipse cx="7.4" cy="17.6" rx="2" ry="1.3" fill="#f3a9bc" opacity=".6"/>
          <ellipse cx="20.6" cy="17.6" rx="2" ry="1.3" fill="#f3a9bc" opacity=".6"/>
        </g>
        <g transform="translate(300 84)">
          <path d="M0 10h20v24H0Z" fill="#f3c6d3" stroke="${line}" stroke-width="2"/>
          <path d="M0 10h20" stroke="#e2a6bb" stroke-width="2"/>
          <path d="M6 10 4-6M11 10 11-8M16 10 18-4" stroke="#c9a06e" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M4-6 5.6-9M11-8l1.4-3M18-4l1.2-3" stroke="#6b5878" stroke-width="2" stroke-linecap="round"/>
          <path d="M7 16q-4-2.6-4.6 1 .8 2.6 4.6.8Z" fill="#e8879e"/>
          <path d="M11 16q4-2.6 4.6 1-.8 2.6-4.6.8Z" fill="#e8879e"/>
          <circle cx="9" cy="17" r="1.6" fill="#f6c2cf"/>
        </g>`}
      </g>

      <!-- ===== 스탠드 ===== -->
      <g class="lamp">
        <path d="M312 114h34l-2 6h-30Z" fill="${boy ? '#b9a8d6' : '#e8b3c4'}" stroke="${line}" stroke-width="2"/>
        <path d="M326 96h8v18h-8Z" fill="${boy ? '#b9a8d6' : '#e8b3c4'}" stroke="${line}" stroke-width="2"/>
        <path d="M330 96C330 82 326 74 316 70" stroke="${boy ? '#b9a8d6' : '#e8b3c4'}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M290 62h44l6 18h-56Z" fill="${boy ? '#c8b6ec' : '#f6c3d2'}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M290 62h44l1.4 4h-46.8Z" fill="${boy ? '#b09ade' : '#e8a6bb'}"/>
        <path d="M284 80h56l-2 3h-52Z" fill="#fff2cf" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
        <g fill="#fff6dc" opacity=".92">
          <path d="m302 66 1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6Z"/>
          <path d="m318 67 1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2Z" opacity=".8"/>
        </g>
        <path d="M284 83h56l24 64h-104Z" fill="url(#${cid}cone)" opacity=".5"/>
      </g>

      <!-- ===== 끄적이는 손 + 펜 ===== -->
      <g class="writing-hand">
        <path d="M148 104C162 106 174 110 184 114" stroke="${set.fill}" stroke-width="10.5" stroke-linecap="round" fill="none"/>
        <path d="M148 104C162 106 174 110 184 114" stroke="${line}" stroke-width="1" fill="none" opacity=".18"/>
        <ellipse cx="190" cy="116" rx="8" ry="7" fill="${skin.base}" stroke="${line}" stroke-width="2.2"/>
        <path d="M193.6 113.4 197 109.6" stroke="${skin.line}" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>
        <path d="M193 114.6 204.6 126" stroke="#7a5a48" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M193 114.6 195.4 112" stroke="#c9a98f" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M203.4 124.8 205.6 127.2" stroke="#4a3540" stroke-width="2.8" stroke-linecap="round"/>
      </g>
      <g class="pen-sparkle" fill="#ffe9b8">
        <circle cx="207" cy="128.4" r="1.5" opacity=".8"/><circle cx="203" cy="132" r=".9" opacity=".55"/>
      </g>
    </svg>`;
  }

  window.MoonChar = {
    render: renderCharacter,
    deskScene,
    face: moodFace,
    hairThumb,
    outfitThumb,
    hairColors: Object.keys(HAIR),
    skinTones: Object.keys(SKIN),
    styles: { girl: GIRL_STYLES, boy: BOY_STYLES },
    outfits: (g) => Object.keys(OUTFIT[g === 'boy' ? 'boy' : 'girl']).map((k) => [k, OUTFIT[g === 'boy' ? 'boy' : 'girl'][k].name]),
    outfitLabel: (g, k) => (OUTFIT[g === 'boy' ? 'boy' : 'girl'][k] || {}).name || '',
    outfitShort: (g, k) => (OUTFIT[g === 'boy' ? 'boy' : 'girl'][k] || {}).short || '',
    hairLabel: (g, k) => (HAIR_LABEL[g === 'boy' ? 'boy' : 'girl'][k]) || '',
    hairHex: (k) => (HAIR[k] || HAIR.chestnut).base,
    skinHex: (k) => (SKIN[k] || SKIN.peach).base
  };
})();
