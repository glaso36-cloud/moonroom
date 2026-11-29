/* ============================================================
   달빛방 · 사람 캐릭터 SVG 렌더러 (v3)
   gender:    girl | boy
   hairStyle: bob | long | pony | half            (girl)
              shortcut | dandy | part | perm     (boy)
   hairColor: cocoa | chestnut | ash | milktea | rose | lavender
   skin:      porcelain | peach | beige | cocoa
   eyes:      awake | happy | sleepy | sparkle
   outfit:    star | cloud | mint | knit
   acc:       nightcap | ribbon | starpin | none
   prop:      doll | book | mug | flower | none
   mood:      awake | happy | sleep | walk | cry | wipe | calm
   ============================================================ */
(function () {
  const HAIR = {
    cocoa:    { base: '#4a3550', shade: '#392740', light: '#6d5473', name: '밤흑갈' },
    chestnut: { base: '#7c4b39', shade: '#643a2c', light: '#a06b4f', name: '밤색' },
    ash:      { base: '#94806f', shade: '#7b6758', light: '#b49f8e', name: '애쉬브라운' },
    milktea:  { base: '#c9a273', shade: '#b18a5c', light: '#e4c59c', name: '밀크티' },
    rose:     { base: '#b8767e', shade: '#9d5d67', light: '#d6999e', name: '로즈브라운' },
    lavender: { base: '#b3a0dd', shade: '#9783c6', light: '#cfc1ef', name: '라벤더' }
  };
  const SKIN = {
    porcelain: { base: '#fce5d8', shade: '#f4cfbf', line: '#e4b8a5', name: '밝은 살구' },
    peach:     { base: '#f8d5c0', shade: '#edbfa7', line: '#dba68d', name: '살구' },
    beige:     { base: '#edc0a2', shade: '#dfa989', line: '#c99374', name: '웜 베이지' },
    cocoa:     { base: '#cb916f', shade: '#b77b5d', line: '#a1684c', name: '코코아' }
  };
  const OUTFIT = {
    star:  { fill: '#cab7ef', fill2: '#b7a1e4', pattern: '#fffbea', cuff: '#f4ecff', name: '별잠옷' },
    cloud: { fill: '#f7e7ca', fill2: '#efd9b4', pattern: '#fffaf0', cuff: '#fffdf6', name: '구름잠옷' },
    mint:  { fill: '#c4e8d8', fill2: '#aedcc9', pattern: '#f6fffb', cuff: '#eafaf3', name: '민트 파자마' },
    knit:  { fill: '#eedac4', fill2: '#e1c9ae', pattern: '#f9eddd', cuff: '#f7e9d8', name: '포근 니트' }
  };
  const INK = '#4a3654';
  const SHOE = { star: '#8f78c9', cloud: '#c3a887', mint: '#85c0a9', knit: '#b79a7c' };
  /* 남자 캐릭터 바지 — 상의와 같은 계열의 톤 낮춘 색 */
  const TROUSER = {
    star:  { fill: '#9481c9', shade: '#7d6ab0' },
    cloud: { fill: '#cbb18f', shade: '#b09778' },
    mint:  { fill: '#8fc6b1', shade: '#79ae99' },
    knit:  { fill: '#b89a7c', shade: '#9e8266' }
  };
  let uid = 0;

  /* ---------------- 얼굴 ---------------- */
  /* 남자 눈: 여자보다 살짝 가로로 넓고 각진 눈매, 하이라이트도 작게 */
  function eyeBoy(x, y, r) {
    return `<g><ellipse cx="${x}" cy="${y}" rx="${r * 0.98}" ry="${r * 0.88}" fill="${INK}"/>
      <circle cx="${x - r * 0.3}" cy="${y - r * 0.32}" r="${r * 0.28}" fill="#fffaf2" opacity=".95"/>
      <circle cx="${x + r * 0.27}" cy="${y + r * 0.3}" r="${r * 0.12}" fill="#fffaf2" opacity=".5"/></g>`;
  }

  /* 남자 눈썹: 도톰하고 직선적인 눈썹 */
  function boyBrows(kind) {
    if (kind === 'cry') {
      return `<g class="face-brow" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9">
        <path d="M73 71.4q8-1.2 16 3.4"/><path d="M111 74.8q8-4.6 16-3.4"/></g>`;
    }
    if (kind === 'sleep' || kind === 'sleepy') {
      return `<g class="face-brow" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".82">
        <path d="M73 74.6q9-3.2 17-1"/><path d="M110 73.6q8-2.2 17 1"/></g>`;
    }
    return `<g class="face-brow" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".92">
      <path d="M73 75q8-3.4 17-1.6"/><path d="M110 73.4q9-1.8 17 1.6"/></g>`;
  }

  function eye(x, y, r) {
    return `<g><ellipse cx="${x}" cy="${y}" rx="${r * 0.86}" ry="${r}" fill="${INK}"/>
      <circle cx="${x - r * 0.34}" cy="${y - r * 0.38}" r="${r * 0.36}" fill="#fffaf2" opacity=".95"/>
      <circle cx="${x + r * 0.28}" cy="${y + r * 0.34}" r="${r * 0.17}" fill="#fffaf2" opacity=".6"/></g>`;
  }

  function renderEyes(kind, boy) {
    const L = 82, R = 118, Y = 88;
    const b = boy ? boyBrows(kind) : '';
    if (kind === 'cry') {
      return `<g class="face-cry">
        ${boy ? b : `<path d="M74 76q7-4 13-1" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>
        <path d="M113 75q7-3 13 1" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>`}
        <path d="M72 86q10 12 20 0" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path d="M108 86q10 12 20 0" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
      </g>`;
    }
    if (kind === 'happy') {
      return `<g class="face-happy">
        <path d="M72 90q10-13 20 0" stroke="${INK}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        <path d="M108 90q10-13 20 0" stroke="${INK}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        ${b}
      </g>`;
    }
    if (kind === 'sleep') {
      return `<g class="face-sleep">
        <path d="M72 87q10 8 20 0" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>
        <path d="M108 87q10 8 20 0" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>
        <path d="M74 95l-2.4 2.8M126 95l2.4 2.8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>
        ${b}
      </g>`;
    }
    if (kind === 'sleepy') {
      return `<g class="face-sleepy">
        <path d="M72 87q10 7 20 0" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>
        <path d="M108 87q10 7 20 0" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>
        <path d="M72 90q10 4 20 0" stroke="${INK}" stroke-width="1.3" fill="none" opacity=".5"/>
        <path d="M108 90q10 4 20 0" stroke="${INK}" stroke-width="1.3" fill="none" opacity=".5"/>
        <path d="M94 97.5h11" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".28"/>
        ${b}
      </g>`;
    }
    if (kind === 'sparkle') {
      return `<g class="face-sparkle">
        ${boy ? eyeBoy(L, Y, 5.9) + eyeBoy(R, Y, 5.9) : eye(L, Y, 5.9) + eye(R, Y, 5.9)}
        <path d="M66 76l1.5 3.4 3.4 1.5-3.4 1.5-1.5 3.4-1.5-3.4-3.4-1.5 3.4-1.5Z" fill="#f9dc9f"/>
        <path d="M136 72l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3Z" fill="#f9dc9f"/>
        ${b}
      </g>`;
    }
    return `<g class="face-awake">${boy ? eyeBoy(L, Y, 5.9) + eyeBoy(R, Y, 5.9) : eye(L, Y, 5.7) + eye(R, Y, 5.7)}${b}</g>`;
  }

  function renderMouth(kind) {
    if (kind === 'cry') {
      return `<path d="M93 109q7-7 14 0" stroke="#a4566a" stroke-width="2.7" fill="none" stroke-linecap="round"/>
        <path d="M97 112q3 2.2 6 0" stroke="#f0a9b8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
    }
    if (kind === 'sleep') {
      return `<path d="M95 105q5 4 10 0" stroke="#a4566a" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
    }
    if (kind === 'happy') {
      return `<path d="M92 103q8 13 16 0q-8 5-16 0Z" fill="#a4566a"/>
        <path d="M96 107q4 3 8 0" fill="#f6aebc" opacity=".9"/>`;
    }
    if (kind === 'sleepy') {
      return `<ellipse cx="100" cy="106" rx="3" ry="3.6" fill="#a4566a" opacity=".7"/>`;
    }
    return `<path d="M94 103q6 7 12 0" stroke="#a4566a" stroke-width="2.7" fill="none" stroke-linecap="round"/>`;
  }

  /* ---------------- 헤어 ---------------- */
  function hairBack(style, h) {
    if (style === 'long') {
      return `<g class="hair-front">
        <path d="M52 86C48 40 72 20 100 20c28 0 52 20 48 66-4-16-11-26-22-32-12 12-28 15-42 10-10-4-20 6-25 22Z" fill="${h.base}"/>
        <path d="M100 22c-8 8-13 18-14 30" stroke="${h.shade}" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
        <path d="M58 62c-4 24-5 54-3 72 1 10 11 10 11-2V70c-3-2-6-5-8-8Z" fill="${h.base}"/>
        <path d="M142 62c4 24 5 54 3 72-1 10-11 10-11-2V70c3-2 6-5 8-8Z" fill="${h.base}"/>
        <path d="M70 44c6-6 13-9 20-9" stroke="${h.light}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".45"/>
      </g>`;
    }
    if (style === 'pony') {
      return `<g class="hair-back">
        <path d="M148 58c22 2 36 20 36 44 0 22-11 40-28 50 9-19 12-38 6-54-4-16-10-30-14-40Z" fill="${h.shade}"/>
        <path d="M150 63c18 2 30 18 30 39 0 19-9 35-24 44 8-17 10-34 5-48-3-14-8-26-11-35Z" fill="${h.base}"/>
        <path d="M160 96c3 18 1 34-6 46" stroke="${h.light}" stroke-width="2" fill="none" opacity=".38" stroke-linecap="round"/>
        <path d="M52 92C46 44 72 20 100 20s54 24 48 72c2 18 3 34 2 42-1 11-8 17-18 17H67c-10 0-17-6-18-17-1-8 0-24 3-42Z" fill="${h.base}"/>
        <circle cx="145" cy="66" r="7.6" fill="#f3c4d1"/>
        <circle cx="145" cy="66" r="3.2" fill="#e29cae"/>
      </g>`;
    }
    // bob
    return `<g class="hair-back">
      <path d="M52 92C46 44 72 20 100 20s54 24 48 72c1 14 2 28 0 36-2 10-9 16-19 16H71c-10 0-17-6-19-16-2-8-1-22 0-36Z" fill="${h.shade}"/>
      <path d="M57 94C52 48 74 26 100 26s48 22 44 68c1 12 1 24 0 30-1 8-7 13-14 13H70c-7 0-13-5-14-13-1-6-1-18 1-30Z" fill="${h.base}"/>
    </g>`;
  }

  const SIDE_LOCK_L = `M 64 58 C 58 74 56 96 58 118 C 59 126 68 126 68 114 L 68 64 C 67 62 65 60 64 58 Z`;
  const SIDE_LOCK_R = `M 136 58 C 142 74 144 96 142 118 C 141 126 132 126 132 114 L 132 64 C 133 62 135 60 136 58 Z`;

  function hairFront(style, h) {
    if (style === 'long') {
      return `<g class="hair-front">
        <path d="M100 20C74 20 52 40 52 86c2-14 8-24 18-30 10 10 20 12 30 6Z" fill="${h.base}"/>
        <path d="M100 20c26 0 48 20 48 66-2-14-8-24-18-30-10 10-20 12-30 6Z" fill="${h.base}"/>
        <path d="M62 54c-5 20-6 46-4 66 1 9 10 9 10-2V62c-2-3-4-5-6-8Z" fill="${h.base}"/>
        <path d="M138 54c5 20 6 46 4 66-1 9-10 9-10-2V62c2-3 4-5 6-8Z" fill="${h.base}"/>
        <path d="M74 46c7-6 14-8 21-7" stroke="${h.light}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".5"/>
      </g>`;
    }
    if (style === 'pony') {
      return `<g class="hair-front">
        <path d="M52 86C48 40 72 20 100 20c28 0 52 20 48 66-6-18-16-28-30-32-14 10-30 12-42 6-10-5-18 7-24 26Z" fill="${h.base}"/>
        ${SIDE_LOCK_L}${SIDE_LOCK_R}
        <path d="M76 44c8-6 16-8 25-8" stroke="${h.light}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".45"/>
      </g>`;
    }
    if (style === 'half') {
      return `<g class="hair-front">
        <path d="M52 86C48 40 72 20 100 20c28 0 52 20 48 66-8-22-24-34-48-34s-40 12-48 34Z" fill="${h.base}"/>
        <ellipse cx="100" cy="20" rx="17" ry="12" fill="${h.base}"/>
        <ellipse cx="100" cy="20" rx="17" ry="12" fill="none" stroke="${h.light}" stroke-width="1.6" opacity=".45"/>
        ${SIDE_LOCK_L}${SIDE_LOCK_R}
        <path d="M82 72c6-6 12-9 18-9" stroke="${h.light}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".35"/>
      </g>`;
    }
    // bob
    return `<g class="hair-front">
      <path d="M52 86C48 40 72 20 100 20c28 0 52 20 48 66-4-16-11-26-22-32-12 12-28 15-42 10-10-4-20 6-25 22Z" fill="${h.base}"/>
      ${SIDE_LOCK_L}${SIDE_LOCK_R}
      <path d="M74 42c8-6 16-8 26-8" stroke="${h.light}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".4"/>
    </g>`;
  }

  /* ---------------- 남자 헤어 ---------------- */
  const GIRL_STYLES = ['bob', 'long', 'pony', 'half'];
  const BOY_STYLES = ['shortcut', 'dandy', 'part', 'perm'];

  function boyHairBack(h) {
    /* 뒤통수 실루엣 — 앞머리 뒤로 1~2px만 비쳐 깊이를 준다 */
    return `<g class="hair-back">
      <path d="M54.8 84C50.6 55 71 32.4 100 32.4c29 0 49.4 22.6 45.2 51.6-.8 8-2.6 12-5 15 .8-9 1.2-17 0-22-16.2 5-64.2 5-80.4 0-1.2 5-.8 13 0 22-2.4-3-4.2-7-5-15Z" fill="${h.shade}"/>
    </g>`;
  }

  /* 구레나룻 — 짧게 정리한 옆머리 */
  function boySideburns(h) {
    return `<path d="M56.2 72c-.8 6-.8 12 0 17 .5 3.6 4.4 3.2 4.2-1l-.4-16Z" fill="${h.base}"/>
      <path d="M143.8 72c.8 6 .8 12 0 17-.5 3.6-4.4 3.2-4.2-1l.4-16Z" fill="${h.base}"/>`;
  }

  function boyHairFront(style, h) {
    const side = boySideburns(h);
    /* 공통: 정수리를 감싸고 옆머리는 관자놀이(눈썹 위)에서 끊기는 남자 헤어 라인 */
    if (style === 'dandy') {
      // 댄디컷 — 이마를 드러내고 옆으로 살짝 넘긴 차분한 스타일
      return `<g class="hair-front">
        <path d="M100 35.5C128 35.5 147 56 143.6 80c-2-7-4.6-14-9-19-7 4-16 6-26 5-9-1-16-3-21-7-6 4-11 9-14 15-2 2-3 4-4 6-1 1-2 2-3 2-2-4-2-9-1-14-2 6-4 10-5.5 12C49 56 68 35.5 100 35.5Z" fill="${h.base}"/>
        <path d="M134 61c-10 7-26 10-40 7-9-2-16-6-20-10" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".28" stroke-linecap="round"/>
        <path d="M70 45c9-6 19-9 29-9" stroke="${h.light}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".5"/>
        <path d="M117 42c11 5 19 12 23 20" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".3" stroke-linecap="round"/>
        ${side}
      </g>`;
    }
    if (style === 'part') {
      // 가르마 — 가운데 가까운 가르마로 양쪽으로 갈라지는 이마
      return `<g class="hair-front">
        <path d="M100 35.5C128 35.5 147 56 143.6 80c-2-7-5-14-9.6-19-5 5-11 8-18 9-6 1-12 0-17-2-4 3-9 4-14 4-5 0-9-2-12-4-6 4-11 9-13 15-1 2-2 4-3 5-1 1-2 2-3 2-2-4-2-9-1-14-2 6-4 10-5.5 12C49 56 68 35.5 100 35.5Z" fill="${h.base}"/>
        <path d="M98 38c-1 10-2 18-2 26" stroke="${h.shade}" stroke-width="1.7" fill="none" opacity=".4" stroke-linecap="round"/>
        <path d="M68 48c8-7 17-11 26-12" stroke="${h.light}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".45"/>
        <path d="M118 42c10 5 17 12 21 20" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".28" stroke-linecap="round"/>
        ${side}
      </g>`;
    }
    if (style === 'perm') {
      // 부드러운 펌 — 결이 살짝 굽은 부드러운 앞머리
      return `<g class="hair-front">
        <path d="M100 35.5C128 35.5 147 56 143.6 80c-2.4-8-5.6-15-10.6-19-1.6 4-5.4 6.6-9.6 6-4-.6-6.6-3.6-6.6-7.6-4 2.6-9 2-12.4-1.6-2.6 3.4-6.8 5.2-11 4.6-3.4-.5-6.2-2.4-7.8-5-4.4 4-7.8 9-9.6 15-1.2 3-2.6 5-4 6-1 1-2 1.4-3 1.6-1-4-1.2-8-1-12-1.6 6-3.2 10-4.8 12C49 56 68 35.5 100 35.5Z" fill="${h.base}"/>
        <circle cx="57.6" cy="68" r="5.4" fill="${h.base}"/>
        <circle cx="142.4" cy="68" r="5.4" fill="${h.base}"/>
        <path d="M72 46c-4-7-2-12 4-15M92 40c-4-6-2-11 4-14M113 42c-3-6-1-11 5-14" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".26" stroke-linecap="round"/>
        <path d="M74 44c8-6 17-9 26-9" stroke="${h.light}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".42"/>
        ${side}
      </g>`;
    }
    // 숏컷 — 이마를 드러낸 짧은 크롭, 옆은 짧게 정리
    return `<g class="hair-front">
      <path d="M100 35.5C128 35.5 147 56 143.6 80c-2-7-4.6-14-9-19-7 4-17 6-27 4.6-9-1.2-16-4-21-8-6 4-11 9-14 15-2 2-3 4-4 6-1 1-2 2-3 2-2-4-2-9-1-14-2 6-4 10-5.5 12C49 56 68 35.5 100 35.5Z" fill="${h.base}"/>
      <path d="M132 60c-11 6-26 8-39 5" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".26" stroke-linecap="round"/>
      <path d="M70 46c9-6 19-9 29-9" stroke="${h.light}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".5"/>
      <path d="M118 43c10 5 18 12 21 20" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".3" stroke-linecap="round"/>
      ${side}
    </g>`;
  }

  /* ---------------- 액세서리 ---------------- */
  function renderAcc(acc, outfitKey) {
    if (acc === 'nightcap') {
      return `<g class="acc acc-nightcap">
        <path d="M52 66C50 28 74 8 100 8c26 0 48 20 46 58-14-11-30-15-46-15s-32 4-48 15Z" fill="#ddcff8"/>
        <path d="M52 66c16-11 32-15 48-15s32 4 46 15l-1 9c-14-10-29-14-45-14s-31 4-46 14Z" fill="#f2ebff"/>
        <path d="M66 40c4-12 16-20 28-22" stroke="#f9f4ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
        <circle cx="100" cy="9" r="10" fill="#fff6e2" stroke="#f2e2c6" stroke-width="1.4"/>
        <path d="M96 7q4-3 8 0" stroke="#f0e3cb" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      </g>`;
    }
    if (acc === 'ribbon') {
      return `<g class="acc acc-ribbon">
        <path d="M136 40q-16-10-19 3 9 9 19 3Z" fill="#f2aebf"/>
        <path d="M140 40q16-10 19 3-9 9-19 3Z" fill="#f2aebf"/>
        <path d="M136 40q-8-5-12-1" stroke="#f8cdd8" stroke-width="1.6" fill="none"/>
        <circle cx="138" cy="43" r="4.6" fill="#e88fa6"/>
      </g>`;
    }
    if (acc === 'starpin') {
      return `<g class="acc acc-starpin">
        <path d="M63 50l2.6 6 6.2 2.6-6.2 2.6-2.6 6-2.6-6-6.2-2.6 6.2-2.6Z" fill="#f7d792" stroke="#eec87e" stroke-width="1"/>
        <circle cx="63" cy="58.6" r="1.6" fill="#fff4d8"/>
      </g>`;
    }
    return '';
  }

  /* ---------------- 소품 ---------------- */
  function renderProp(prop, skin) {
    if (prop === 'doll') {
      return `<g class="prop prop-doll">
        <ellipse cx="168" cy="190" rx="13" ry="15" fill="#f0d9b8"/>
        <ellipse cx="168" cy="188" rx="8" ry="9" fill="#f9ecd8"/>
        <circle cx="168" cy="162" r="13.5" fill="#f7e6cd"/>
        <circle cx="157" cy="152" r="5.6" fill="#f7e6cd"/><circle cx="179" cy="152" r="5.6" fill="#f7e6cd"/>
        <circle cx="157" cy="152" r="2.6" fill="#f2c6cf"/><circle cx="179" cy="152" r="2.6" fill="#f2c6cf"/>
        <circle cx="163.5" cy="161" r="1.7" fill="#6a5370"/><circle cx="172.5" cy="161" r="1.7" fill="#6a5370"/>
        <path d="M165 166q3 3.4 6.4 0" stroke="#6a5370" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <path d="M160 185q8-5 16 0" stroke="#e3c9a6" stroke-width="1.6" fill="none"/>
      </g>`;
    }
    if (prop === 'book') {
      return `<g class="prop prop-book">
        <g transform="rotate(-10 168 172)">
          <rect x="148" y="152" width="38" height="30" rx="4" fill="#b3a0dd"/>
          <rect x="151" y="155" width="32" height="24" rx="3" fill="#fffaf0"/>
          <path d="M167 155v24" stroke="#e6d9bf" stroke-width="1.4"/>
          <path d="M156 163h8M156 168h6M172 163h7M172 168h5" stroke="#dccdb4" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      </g>`;
    }
    if (prop === 'mug') {
      return `<g class="prop prop-mug">
        <path d="M156 170h25v20a7 7 0 0 1-7 7h-11a7 7 0 0 1-7-7Z" fill="#f7e5c9" stroke="#e6cda6" stroke-width="1.4"/>
        <path d="M181 174h4.4a6 6 0 0 1 0 12h-4.4" stroke="#e6cda6" stroke-width="3" fill="none"/>
        <path d="M156 180h25" stroke="#e9d3b0" stroke-width="1.4" opacity=".8"/>
        <path d="M163 162q3.4-4 0-8M171 162q3.4-4 0-8" stroke="#dcc8ab" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/>
      </g>`;
    }
    if (prop === 'flower') {
      return `<g class="prop prop-flower">
        <path d="M164 200c-2-14 0-24 4-32" stroke="#8fb79b" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M167 184c-8-3-12-8-12-14 7 0 11 4 12 14Z" fill="#a6cbb0"/>
        <g transform="translate(169 162)">
          <circle cx="0" cy="-9" r="6.4" fill="#f8cfd9"/><circle cx="8.6" cy="-3" r="6.4" fill="#f8cfd9"/>
          <circle cx="5.2" cy="7.4" r="6.4" fill="#f8cfd9"/><circle cx="-5.2" cy="7.4" r="6.4" fill="#f8cfd9"/>
          <circle cx="-8.6" cy="-3" r="6.4" fill="#f8cfd9"/><circle cx="0" cy="0" r="4.6" fill="#f6d99e"/>
        </g>
      </g>`;
    }
    return '';
  }

  /* ---------------- 몸통 ---------------- */
  function renderBody(o) {
    const outfit = OUTFIT[o.outfit] || OUTFIT.star;
    const skin = SKIN[o.skin] || SKIN.peach;
    const shoe = SHOE[o.outfit] || SHOE.star;
    const legs = !!o.legs;
    const id = 'ch' + (++uid);
    const knit = o.outfit === 'knit';
    const boy = o.gender === 'boy';
    const torso = boy
      ? 'M66 192c-8-18-7-45 9-56 9-7 41-7 50 0 16 11 17 38 9 56-9 9-59 9-68 0Z'
      : 'M68 192c-8-20-6-46 10-56 10-6 34-6 44 0 16 10 18 36 10 56-10 9-54 9-64 0Z';
    const armX = boy ? [60.5, 139.5] : [63, 137];

    let pattern = '';
    if (o.outfit === 'star') {
      pattern = `<g fill="${outfit.pattern}" opacity=".92">
        <path d="m80 164 1.7 3.8 3.8 1.7-3.8 1.7-1.7 3.8-1.7-3.8-3.8-1.7 3.8-1.7Z"/>
        <path d="m122 178 1.5 3.4 3.4 1.5-3.4 1.5-1.5 3.4-1.5-3.4-3.4-1.5 3.4-1.5Z"/>
        <path d="m100 186 1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2Z"/>
        <path d="m116 152 1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2Z"/></g>`;
    } else if (o.outfit === 'cloud') {
      pattern = `<g fill="${outfit.pattern}" opacity=".95">
        <ellipse cx="80" cy="170" rx="9" ry="5"/><ellipse cx="89" cy="166" rx="6.6" ry="4.4"/>
        <ellipse cx="120" cy="182" rx="8" ry="4.6"/><ellipse cx="112" cy="179" rx="5.8" ry="4"/></g>`;
    } else if (o.outfit === 'mint') {
      pattern = `<g fill="${outfit.pattern}" opacity=".85">
        <circle cx="80" cy="162" r="2.8"/><circle cx="118" cy="172" r="2.4"/><circle cx="96" cy="184" r="2.2"/></g>`;
    } else {
      pattern = `<g stroke="${outfit.fill2}" stroke-width="1.4" opacity=".8" stroke-linecap="round">
        <path d="M78 158v40M85 154v46M92 152v48M108 152v48M115 154v46M122 158v40"/></g>`;
    }

    const collar = knit
      ? `<path d="M84 133c3 7 9 10 16 10s13-3 16-10l-2-7c-4 3-9 5-14 5s-10-2-14-5Z" fill="${outfit.cuff}"/>
         <path d="M86 132c4 5 9 8 14 8s10-3 14-8" stroke="${outfit.fill2}" stroke-width="1.1" fill="none" opacity=".75"/>`
      : boy
        ? `<path d="M88 133l12 14 12-14" fill="none" stroke="${outfit.cuff}" stroke-width="3.6" stroke-linecap="round"/>
         <circle cx="100" cy="160" r="2" fill="${outfit.cuff}" opacity=".9"/>
         <circle cx="100" cy="174" r="2" fill="${outfit.cuff}" opacity=".9"/>`
        : `<path d="M88 134q12 13 24 0" fill="none" stroke="${outfit.cuff}" stroke-width="4" stroke-linecap="round"/>
         <circle cx="100" cy="154" r="2.2" fill="${outfit.cuff}" opacity=".95"/>
         <circle cx="100" cy="168" r="2.2" fill="${outfit.cuff}" opacity=".95"/>
         <circle cx="100" cy="182" r="2.2" fill="${outfit.cuff}" opacity=".95"/>`;

    return `<defs><clipPath id="${id}body"><path d="${torso}"/></clipPath></defs>
      ${legs ? `<g class="legs">
        <g class="leg leg-l"><rect x="84" y="186" width="12" height="20" rx="6" fill="${skin.shade}"/>
          <ellipse cx="90" cy="207" rx="9.6" ry="5.8" fill="${shoe}"/></g>
        <g class="leg leg-r"><rect x="104" y="186" width="12" height="20" rx="6" fill="${skin.shade}"/>
          <ellipse cx="110" cy="207" rx="9.6" ry="5.8" fill="${shoe}"/></g>
      </g>` : ''}

      <g class="body">
        <path d="${torso}" fill="${outfit.fill}"/>
        <g clip-path="url(#${id}body)">
          ${pattern}
          <path d="M64 136h72v12H64Z" fill="${outfit.fill2}" opacity=".45"/>
        </g>
        ${collar}
        <!-- 소매 + 손 -->
        <g class="arm arm-l"><ellipse cx="${armX[0]}" cy="166" rx="9" ry="14.5" fill="${outfit.fill}" transform="rotate(10 ${armX[0]} 166)"/>
          <circle cx="${armX[0] - 3}" cy="184" r="6.2" fill="${skin.base}"/></g>
        <g class="arm arm-r"><ellipse cx="${armX[1]}" cy="166" rx="9" ry="14.5" fill="${outfit.fill}" transform="rotate(-10 ${armX[1]} 166)"/>
          <circle cx="${armX[1] + 3}" cy="184" r="6.2" fill="${skin.base}"/></g>
      </g>`;
  }

  /* ---------------- 남자 몸통: 투피스(상의 + 바지) ---------------- */
  function renderBoyBody(o) {
    const outfit = OUTFIT[o.outfit] || OUTFIT.star;
    const skin = SKIN[o.skin] || SKIN.peach;
    const shoe = SHOE[o.outfit] || SHOE.star;
    const pants = TROUSER[o.outfit] || TROUSER.star;
    const id = 'ch' + (++uid);
    const knit = o.outfit === 'knit';

    /* 상의: 어깨는 반듯한 파자마 셔츠, 밑단은 일자로 떨어지고 앞여밈 단추가 있다 */
    const torso = 'M81 136c-3.6 0-6 2.4-6 6v44c0 3 2 5.2 5 5.2h40c3 0 5-2.2 5-5.2v-44c0-3.6-2.4-6-6-6Z';

    let pattern = '';
    if (o.outfit === 'star') {
      pattern = `<g fill="${outfit.pattern}" opacity=".9">
        <path d="m84 160 1.5 3.4 3.4 1.5-3.4 1.5-1.5 3.4-1.5-3.4-3.4-1.5 3.4-1.5Z"/>
        <path d="m117 168 1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3Z"/>
        <path d="m110 182 1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z"/></g>`;
    } else if (o.outfit === 'cloud') {
      pattern = `<g fill="${outfit.pattern}" opacity=".95">
        <ellipse cx="86" cy="164" rx="7" ry="3.8"/><ellipse cx="93" cy="161" rx="4.8" ry="3.2"/>
        <ellipse cx="116" cy="174" rx="6.2" ry="3.4"/><ellipse cx="110.4" cy="171.8" rx="4.4" ry="2.8"/></g>`;
    } else if (o.outfit === 'mint') {
      pattern = `<g fill="${outfit.pattern}" opacity=".8">
        <circle cx="86" cy="158" r="2.2"/><circle cx="116" cy="166" r="2"/><circle cx="109" cy="180" r="1.9"/></g>`;
    } else {
      pattern = `<g stroke="${outfit.fill2}" stroke-width="1.3" opacity=".7" stroke-linecap="round">
        <path d="M82 150v40M87.6 148v43M93.2 147v45M106.8 147v45M112.4 148v43M118 150v40"/></g>`;
    }

    const collar = knit
      ? `<path d="M88 136c2.6 5.4 7.8 8.4 12 8.4s9.4-3 12-8.4l-1.2-4c-3.4 2.4-7.2 3.6-10.8 3.6s-7.4-1.2-10.8-3.6Z" fill="${outfit.cuff}"/>
         <path d="M90 135c3.2 3.6 6.6 5.4 10 5.4s6.8-1.8 10-5.4" stroke="${outfit.fill2}" stroke-width="1" fill="none" opacity=".7"/>`
      : `<path d="M90.5 136l9.5 9.6 9.5-9.6" fill="none" stroke="${outfit.cuff}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M90.5 136l-2.2-3 4.8-1.4M109.5 136l2.2-3-4.8-1.4" fill="${outfit.cuff}" opacity=".85"/>`;

    /* 앞여밈 단추 — 파자마 상의처럼 보이게 */
    const placket = `<path d="M100 147v42" stroke="${outfit.fill2}" stroke-width="1.1" opacity=".5"/>
      ${[157, 170, 183].map((y) => `<circle cx="100" cy="${y}" r="1.8" fill="${outfit.cuff}"/>
        <circle cx="100" cy="${y}" r="1.8" fill="none" stroke="${outfit.fill2}" stroke-width=".6" opacity=".55"/>`).join('')}`;

    return `<defs><clipPath id="${id}boybody"><path d="${torso}"/></clipPath></defs>
      <!-- 바지: 허리 → 두 갈래 다리 -->
      <g class="trousers">
        <path d="M77 181h46v10.6c0 3-2.4 5.4-5.4 5.4H82.4C79.4 197 77 194.6 77 191.6Z" fill="${pants.fill}"/>
        <path d="M78.5 187.4h43" stroke="${pants.shade}" stroke-width="1.1" opacity=".5"/>
        <g class="leg leg-l">
          <path d="M77 191.4h21v14c0 2.8-2.2 5-5 5H82c-2.8 0-5-2.2-5-5Z" fill="${pants.fill}"/>
          <path d="M78.4 206h18.2" stroke="${pants.shade}" stroke-width="1.1" opacity=".38"/>
          <ellipse cx="87.4" cy="211.2" rx="8" ry="4" fill="${shoe}"/>
          <ellipse cx="86.2" cy="209.8" rx="5.2" ry="1.5" fill="#fffaf0" opacity=".18"/>
        </g>
        <g class="leg leg-r">
          <path d="M102 191.4h21v14c0 2.8-2.2 5-5 5h-11c-2.8 0-5-2.2-5-5Z" fill="${pants.fill}"/>
          <path d="M103.4 206h18.2" stroke="${pants.shade}" stroke-width="1.1" opacity=".38"/>
          <ellipse cx="112.6" cy="211.2" rx="8" ry="4" fill="${shoe}"/>
          <ellipse cx="111.4" cy="209.8" rx="5.2" ry="1.5" fill="#fffaf0" opacity=".18"/>
        </g>
      </g>

      <g class="body">
        <path d="${torso}" fill="${outfit.fill}"/>
        <g clip-path="url(#${id}boybody)">
          ${pattern}
          <path d="M74 134h52v8H74Z" fill="${outfit.fill2}" opacity=".34"/>
          <path d="M74 183h52v9H74Z" fill="${outfit.fill2}" opacity=".4"/>
        </g>
        <path d="M75 190.2h50" stroke="${outfit.fill2}" stroke-width="1.4" opacity=".8"/>
        ${collar}
        ${placket}
        <!-- 소매 + 손 -->
        <g class="arm arm-l">
          <ellipse cx="74.2" cy="159" rx="5.4" ry="11.4" fill="${outfit.fill}" transform="rotate(7 74.2 159)"/>
          <circle cx="72.8" cy="173.4" r="4.8" fill="${skin.base}"/>
        </g>
        <g class="arm arm-r">
          <ellipse cx="125.8" cy="159" rx="5.4" ry="11.4" fill="${outfit.fill}" transform="rotate(-7 125.8 159)"/>
          <circle cx="127.2" cy="173.4" r="4.8" fill="${skin.base}"/>
        </g>
      </g>`;
  }

  /* ---------------- 전체 ---------------- */
  const TEARS = `
    <ellipse class="tear t1" cx="86" cy="98" rx="3.2" ry="4.6" fill="#cfe8ff"/>
    <ellipse class="tear t2" cx="122" cy="100" rx="3" ry="4.2" fill="#cfe8ff"/>
    <ellipse class="tear t3" cx="83" cy="103" rx="2.4" ry="3.4" fill="#cfe8ff"/>
    <ellipse class="tear t4" cx="125" cy="97" rx="2.2" ry="3.2" fill="#cfe8ff"/>
    <circle class="tear-shine" cx="85" cy="96.4" r=".9" fill="#ffffff" opacity=".85"/>
    <circle class="tear-shine" cx="121" cy="98.4" r=".85" fill="#ffffff" opacity=".85"/>`;

  function renderCharacter(o) {
    o = o || {};
    const hair = HAIR[o.hairColor] || HAIR.chestnut;
    const skin = SKIN[o.skin] || SKIN.peach;
    const eyes = o.eyes || 'awake';
    const mood = o.mood || 'awake';
    const gender = o.gender === 'boy' ? 'boy' : 'girl';
    const boy = gender === 'boy';
    const blush = o.blush === undefined ? !boy : o.blush !== false;
    const style = gender === 'boy'
      ? (BOY_STYLES.includes(o.hairStyle) ? o.hairStyle : 'shortcut')
      : (GIRL_STYLES.includes(o.hairStyle) ? o.hairStyle : 'bob');
    const id = 'ch' + (++uid);
    const isAsleep = mood === 'sleep';
    const isCry = mood === 'cry';
    const isWipe = mood === 'wipe';
    const isCalm = mood === 'calm';
    const eyeKind = isCry ? 'cry'
      : isAsleep ? 'sleep'
        : (mood === 'happy' || isCalm) ? 'happy'
          : isWipe ? 'sleepy' : eyes;
    const mouthKind = isAsleep ? 'sleep'
      : mood === 'happy' ? 'happy'
        : isCry ? 'cry'
          : (isCalm || isWipe) ? 'awake' : eyes;
    const legs = !!o.legs;
    const headRx = gender === 'boy' ? 43.6 : 45;
    const headRy = gender === 'boy' ? 43 : 44;
    const cheekY = gender === 'boy' ? 101 : 102;

    return `<svg class="char char-${mood} char-${gender}" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="달빛 친구">
      <defs>
        <radialGradient id="${id}glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#fff3d0" stop-opacity=".5"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/>
        </radialGradient>
      </defs>
      ${o.halo ? `<circle cx="100" cy="110" r="98" fill="url(#${id}glow)"/>` : ''}

      ${gender === 'boy' ? boyHairBack(hair) : hairBack(style, hair)}

      <!-- 목 -->
      <rect x="91" y="112" width="18" height="20" rx="7" fill="${skin.shade}"/>

      ${boy ? renderBoyBody({ ...o, gender }) : renderBody({ ...o, legs, gender })}

      <!-- 머리 -->
      <g class="head">
        ${boy
          ? `<path d="M100 39C132 39 143.6 60 143.6 86c0 20-19.6 39-43.6 39S56.4 106 56.4 86C56.4 60 68 39 100 39Z" fill="${skin.base}"/>`
          : `<ellipse cx="100" cy="82" rx="${headRx}" ry="${headRy}" fill="${skin.base}"/>`}
        <path d="M55 82q0-26 26-38" stroke="${skin.line}" stroke-width="1.3" fill="none" opacity=".18"/>
        ${renderEyes(eyeKind, boy)}
        <ellipse cx="100" cy="97" rx="1.8" ry="1.4" fill="${skin.line}" opacity=".7"/>
        ${renderMouth(mouthKind)}
        ${blush ? `<g class="blush" opacity="${mood === 'happy' || isCalm ? '.55' : '.38'}">
          <ellipse cx="66" cy="${cheekY}" rx="9.4" ry="5.4" fill="#f4909f"/>
          <ellipse cx="134" cy="${cheekY}" rx="9.4" ry="5.4" fill="#f4909f"/>
        </g>` : ''}
        ${isCry ? `<g class="tears">${TEARS}</g>` : ''}
        ${gender === 'boy' ? boyHairFront(style, hair) : hairFront(style, hair)}
        ${renderAcc(o.acc, o.outfit)}
        ${isWipe ? `<g class="wipe-hand" transform="rotate(-14 132 98)">
          <ellipse cx="132" cy="98" rx="8.6" ry="6.6" fill="${skin.base}"/>
          <path d="M138 103c5 2 7 5 6 9" stroke="${skin.line}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
          <path d="M126 92c3-2 6-2 9-1" stroke="${skin.line}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".5"/>
        </g>` : ''}
      </g>

      ${renderProp(o.prop, skin)}

      ${mood === 'happy' || isCalm ? `<g class="sparkle">
        <path d="M152 70l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2Z" fill="#f9dc9f"/>
        <path d="M42 92l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6Z" fill="#f9dc9f" opacity=".85"/>
      </g>` : ''}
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

  window.MoonChar = {
    render: renderCharacter,
    face: moodFace,
    hairColors: Object.keys(HAIR),
    skinTones: Object.keys(SKIN),
    styles: { girl: GIRL_STYLES, boy: BOY_STYLES },
    hairHex: (k) => (HAIR[k] || HAIR.chestnut).base,
    skinHex: (k) => (SKIN[k] || SKIN.peach).base
  };
})();
