/* ============================================================
   달빛방 · 사람 캐릭터 SVG 렌더러 (v5)
   - 포근한 동화/감성 2D 일러스트 비율로 전면 재설계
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
    porcelain: { base: '#fce4d6', shade: '#f6cab8', line: '#e2b09c', hi: '#fff6f0', name: '밝은 살구' },
    peach:     { base: '#f8d3bd', shade: '#eebaa2', line: '#d79c82', hi: '#ffeade', name: '살구' },
    beige:     { base: '#edbfa0', shade: '#dfa787', line: '#c58f70', hi: '#f9dcc6', name: '웜 베이지' },
    cocoa:     { base: '#cb916f', shade: '#b67859', line: '#9d6247', hi: '#e0ad8b', name: '코코아' }
  };
  const OUTFIT = {
    star:  { fill: '#c9b5f0', fill2: '#b39ce4', deep: '#9c83d3', pattern: '#fffbea', cuff: '#f5eeff', name: '별잠옷' },
    cloud: { fill: '#f7e6c8', fill2: '#efd7b0', deep: '#dcc39c', pattern: '#fffaf0', cuff: '#fffdf6', name: '구름잠옷' },
    mint:  { fill: '#c2e8d8', fill2: '#a9dcc6', deep: '#8ec7ae', pattern: '#f6fffb', cuff: '#eafaf3', name: '민트 파자마' },
    knit:  { fill: '#eedac4', fill2: '#dfc4a6', deep: '#c9ab8b', pattern: '#f9eddd', cuff: '#fbf1e4', name: '포근 니트' }
  };
  const INK = '#3e2b4b';
  const MOUTH = '#b5607a';
  const MOUTH_IN = '#f0a2b3';
  const IRIS = '#6f4f84';
  const IRIS_LOW = '#cf9270';
  const SHOE = { star: '#8f78c9', cloud: '#c3a887', mint: '#85c0a9', knit: '#b79a7c' };
  /* 남자 캐릭터 바지 — 상의와 같은 계열의 톤 낮춘 색 */
  const TROUSER = {
    star:  { fill: '#9481c9', shade: '#7b68ae' },
    cloud: { fill: '#cbb18f', shade: '#b09778' },
    mint:  { fill: '#8fc6b1', shade: '#77ac97' },
    knit:  { fill: '#b89a7c', shade: '#9c8065' }
  };
  let uid = 0;

  /* ---------------- 얼굴 비율 기준 ---------------- */
  const HEAD_G = 'M100 37.5C121 37.5 138.5 48 144.5 68C148 81 147.5 97 141 109C135 120 117 126 100 126C83 126 65 120 59 109C52.5 97 52 81 55.5 68C61.5 48 79 37.5 100 37.5Z';
  const HEAD_B = 'M100 38C121 38 139 48.5 145 69C149 83 147.5 99 140.5 110.5C134 121 117 126.5 100 126.5C83 126.5 66 121 59.5 110.5C52.5 99 51 83 55 69C61 48.5 79 38 100 38Z';
  const EYE_L = 81, EYE_R = 119, EYE_Y = 91.2;
  const NECK = 'M92 112h16v16.5c0 4.4-3.4 7.4-8 7.4s-8-3-8-7.4Z';

  /* ---------------- 눈 ---------------- */
  function eyePath(x, y, rx, ry) {
    return `M${x - rx} ${y}C${x - rx} ${y - ry * 0.82} ${x - rx * 0.46} ${y - ry} ${x} ${y - ry}` +
      `C${x + rx * 0.46} ${y - ry} ${x + rx} ${y - ry * 0.82} ${x + rx} ${y}` +
      `C${x + rx} ${y + ry * 0.82} ${x + rx * 0.52} ${y + ry} ${x} ${y + ry}` +
      `C${x - rx * 0.52} ${y + ry} ${x - rx} ${y + ry * 0.82} ${x - rx} ${y}Z`;
  }

  /* 맑고 큰 눈 — 깊이 있는 동공 + 홍채 톤 + 하이라이트 2개 */
  function openEye(x, y, rx, ry, girl) {
    const dir = x < 100 ? -1 : 1;
    return `<g class="eye">
      <path d="${eyePath(x, y, rx, ry)}" fill="${INK}"/>
      <ellipse cx="${x}" cy="${y + ry * 0.08}" rx="${rx * 0.8}" ry="${ry * 0.64}" fill="${IRIS}"/>
      <ellipse cx="${x}" cy="${y + ry * 0.14}" rx="${rx * 0.38}" ry="${ry * 0.4}" fill="#2c1d35"/>
      
      <circle cx="${x - rx * 0.34}" cy="${y - ry * 0.32}" r="${rx * 0.32}" fill="#fffaf2"/>
      <circle cx="${x + rx * 0.34}" cy="${y + ry * 0.36}" r="${rx * 0.15}" fill="#fffaf2" opacity=".9"/>
      ${girl ? `<path d="M${x + dir * rx * 0.9} ${y - ry * 0.86}q${dir * 2.6} ${-0.8} ${dir * 3.4} ${1.4}"
        stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  /* 졸린 눈 — 반쯤 내려온 눈꺼풀, 속눈썹, 눈동자 아래쪽만 보임 */
  function halfEye(x, y, rx, ry, girl) {
    const dir = x < 100 ? -1 : 1;
    const lid = y - ry * 0.1;
    return `<g class="eye">
      <path d="M${x - rx} ${lid}C${x - rx} ${y + ry * 0.86} ${x - rx * 0.52} ${y + ry} ${x} ${y + ry}` +
      `C${x + rx * 0.52} ${y + ry} ${x + rx} ${y + ry * 0.86} ${x + rx} ${lid}Z" fill="${INK}"/>
      <ellipse cx="${x}" cy="${y + ry * 0.4}" rx="${rx * 0.62}" ry="${ry * 0.4}" fill="${IRIS}"/>
      <circle cx="${x - rx * 0.26}" cy="${y + ry * 0.24}" r="${rx * 0.19}" fill="#fffaf2" opacity=".9"/>
      <path d="M${x - rx - 0.4} ${lid}Q${x} ${lid - 2.2} ${x + rx + 0.4} ${lid}"
        stroke="${INK}" stroke-width="${girl ? 2.8 : 2.4}" fill="none" stroke-linecap="round"/>
      ${girl ? `<path d="M${x + dir * (rx + 0.4)} ${lid - 0.2}q${dir * 2.4} ${-0.2} ${dir * 3.2} ${1.6}"
        stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  /* 웃는 눈 (^ ^) */
  function smileEye(x, y, rx, ry, girl) {
    return `<g class="eye">
      <path d="M${x - rx} ${y + ry * 0.3}Q${x} ${y - ry * 0.95} ${x + rx} ${y + ry * 0.3}"
        stroke="${INK}" stroke-width="${girl ? 3.8 : 3.4}" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  /* 반짝이는 눈 — 큰 눈 + 별빛 하이라이트 */
  function sparkleEye(x, y, rx, ry, girl) {
    const dir = x < 100 ? -1 : 1;
    return `<g class="eye">
      <path d="${eyePath(x, y, rx, ry)}" fill="${INK}"/>
      <ellipse cx="${x}" cy="${y + ry * 0.22}" rx="${rx * 0.82}" ry="${ry * 0.62}" fill="#7d5797"/>
      <ellipse cx="${x}" cy="${y + ry * 0.42}" rx="${rx * 0.4}" ry="${ry * 0.3}" fill="#2b1c33"/>
      <path d="M${x - rx * 0.36} ${y - ry * 0.64}l${rx * 0.2} ${rx * 0.44} ${rx * 0.44} ${rx * 0.2} -${rx * 0.44} ${rx * 0.2} -${rx * 0.2} ${rx * 0.44} -${rx * 0.2} -${rx * 0.44} -${rx * 0.44} -${rx * 0.2} ${rx * 0.44} -${rx * 0.2}Z" fill="#fffdf2"/>
      <circle cx="${x + rx * 0.36}" cy="${y + ry * 0.4}" r="${rx * 0.15}" fill="#fffaf2" opacity=".9"/>
      ${girl ? `<path d="M${x + dir * rx * 0.9} ${y - ry * 0.86}q${dir * 2.4} ${-1} ${dir * 3.2} ${1.2}"
        stroke="${INK}" stroke-width="1.7" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  /* 우는 눈 (><) */
  function cryEye(x, y, rx, ry, girl) {
    return `<g class="eye">
      <path d="M${x - rx} ${y - ry * 0.5}Q${x} ${y + ry * 0.9} ${x + rx} ${y - ry * 0.5}"
        stroke="${INK}" stroke-width="${girl ? 3.4 : 3}" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  /* 잠든 눈 (∩) */
  function sleepEye(x, y, rx, ry, girl) {
    return `<g class="eye">
      <path d="M${x - rx} ${y + ry * 0.16}Q${x} ${y - ry * 0.44} ${x + rx} ${y + ry * 0.16}"
        stroke="${INK}" stroke-width="${girl ? 3.2 : 2.8}" fill="none" stroke-linecap="round"/>
      ${girl ? `<path d="M${x - rx - 1} ${y}q-1.6 -1.4 -2.6 -0.4M${x + rx + 1} ${y}q1.6 -1.4 2.6 -0.4"
        stroke="${INK}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/>` : ''}
    </g>`;
  }

  /* 부드럽게 감은 눈 (진정) */
  function calmEye(x, y, rx, ry, girl) {
    return `<g class="eye">
      <path d="M${x - rx} ${y + ry * 0.34}Q${x} ${y - ry * 0.3} ${x + rx} ${y + ry * 0.32}"
        stroke="${INK}" stroke-width="${girl ? 3.2 : 2.8}" fill="none" stroke-linecap="round" opacity=".9"/>
      ${girl ? `<path d="M${x + (x < 100 ? -1 : 1) * (rx + 0.6)} ${y + ry * 0.26}q${x < 100 ? -2.4 : 2.4} .4 ${x < 100 ? -3.2 : 3.2} 1.6"
        stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : ''}
    </g>`;
  }

  function renderBrows(kind, boy, hair) {
    const col = hair ? (hair.base === '#94806f' || hair.base === '#c9a273' || hair.base === '#b3a0dd' ? hair.shade : hair.base) : INK;
    const w = boy ? 2.6 : 1.9;
    const op = boy ? '.9' : '.55';
    const y = boy ? 77.2 : 78.4;
    if (boy) {
      const arc = kind === 'cry'
        ? [`M71.6 ${y + 1.6}q7.4 -2.8 14.6 1.6`, `M113.6 ${y + 3.2}q7 -4.4 14.8 -1.4`]
        : kind === 'sleepy' || kind === 'sleep' || kind === 'calm'
          ? [`M72 ${y + 0.8}q7.6 -2.6 14.4 -0.6`, `M113.6 ${y}q7.2 -2 14.4 .6`]
          : [`M71.8 ${y + 0.4}q7.6 -3.2 14.6 -0.4`, `M113.6 ${y - 0.2}q7.4 -2.8 14.6 .4`];
      return `<g class="face-brow" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}">
        <path d="${arc[0]}"/><path d="${arc[1]}"/></g>`;
    }
    return `<g class="face-brow" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}">
      <path d="M73.6 ${y + 0.6}q6.6 -2.4 13 -0.6"/>
      <path d="M113.4 ${y}q6.4 -1.8 13 0.6"/></g>`;
  }

  function renderEyes(kind, boy, hair) {
    const b = renderBrows(kind, boy, hair);
    if (kind === 'cry') {
      return `<g class="face-cry">${cryEye(EYE_L, EYE_Y + 0.6, 7, 8, !boy)}${cryEye(EYE_R, EYE_Y + 0.6, 7, 8, !boy)}${b}</g>`;
    }
    if (kind === 'happy' || kind === 'joy') {
      return `<g class="face-happy">${smileEye(EYE_L, EYE_Y, 7.4, 8, !boy)}${smileEye(EYE_R, EYE_Y, 7.4, 8, !boy)}${b}</g>`;
    }
    if (kind === 'sleep') {
      return `<g class="face-sleep">${sleepEye(EYE_L, EYE_Y, 7.2, 7.6, !boy)}${sleepEye(EYE_R, EYE_Y, 7.2, 7.6, !boy)}${b}</g>`;
    }
    if (kind === 'sleepy') {
      return `<g class="face-sleepy">${halfEye(EYE_L, EYE_Y, 7.2, 8.4, !boy)}${halfEye(EYE_R, EYE_Y, 7.2, 8.4, !boy)}${b}</g>`;
    }
    if (kind === 'calm') {
      return `<g class="face-calm">${calmEye(EYE_L, EYE_Y, 7.2, 8, !boy)}${calmEye(EYE_R, EYE_Y, 7.2, 8, !boy)}${b}</g>`;
    }
    if (kind === 'sparkle') {
      return `<g class="face-sparkle">${sparkleEye(EYE_L, EYE_Y, 7.9, 9.2, !boy)}${sparkleEye(EYE_R, EYE_Y, 7.9, 9.2, !boy)}${b}</g>`;
    }
    return `<g class="face-awake">${openEye(EYE_L, EYE_Y, 7.1, 8.4, !boy)}${openEye(EYE_R, EYE_Y, 7.1, 8.4, !boy)}${b}</g>`;
  }

  function renderMouth(kind) {
    if (kind === 'cry') {
      return `<path d="M94 111.4q6 -5.4 12 0" stroke="${MOUTH}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M97.4 113.4q2.6 1.8 5.2 0" stroke="${MOUTH_IN}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>`;
    }
    if (kind === 'sleep') {
      return `<path d="M96 111.2q4 3 8 0" stroke="${MOUTH}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>`;
    }
    if (kind === 'happy' || kind === 'joy') {
      return `<path d="M92.6 109.4q7.4 11.6 14.8 0q-7.4 4-14.8 0Z" fill="${MOUTH}"/>
        <path d="M96.4 111.8q3.6 2.6 7.2 0" fill="${MOUTH_IN}" opacity=".95"/>`;
    }
    if (kind === 'sleepy') {
      return `<ellipse cx="100" cy="112" rx="2.7" ry="3.2" fill="${MOUTH}" opacity=".8"/>`;
    }
    if (kind === 'calm') {
      return `<path d="M94.8 110.8q5.2 4.6 10.4 0" stroke="${MOUTH}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".9"/>`;
    }
    if (kind === 'sniff') {
      return `<path d="M95.2 111.6q2.8 -2.2 4.8 0t4.8 0" stroke="${MOUTH}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>`;
    }
    if (kind === 'sparkle') {
      return `<path d="M94.4 109.6q5.6 7.8 11.2 0q-5.6 3 -11.2 0Z" fill="${MOUTH}"/>
        <path d="M97.2 111.4q2.8 1.8 5.6 0" fill="${MOUTH_IN}" opacity=".92"/>`;
    }
    return `<path d="M94.6 110.8q5.4 5.4 10.8 0" stroke="${MOUTH}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
  }

  /* ---------------- 헤어 헬퍼 ---------------- */
  const GIRL_STYLES = ['bob', 'long', 'pony', 'half'];
  const BOY_STYLES = ['shortcut', 'dandy', 'part', 'perm'];

  function shine(paths, color, width, opacity) {
    return `<g stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" opacity="${opacity}">${paths.map((d) => `<path d="${d}"/>`).join('')}</g>`;
  }

  /* =============== 여자 헤어 =============== */
  const SIDE_BOB_L = 'M53.4 76C47.6 92 46.8 108 49.8 121.6C51 127.2 59.2 127.4 60 121.2C61.2 110 60.4 92 62.4 80Z';
  const SIDE_BOB_R = 'M146.6 76C152.4 92 153.2 108 150.2 121.6C149 127.2 140.8 127.4 140 121.2C138.8 110 139.6 92 137.6 80Z';

  function girlHairBack(style, h) {
    if (style === 'long') {
      return `<g class="hair-back">
        <path d="M100 24C139 24 158 52 157 92C156 118 154 144 151 164C149 178 147 188 144 194C142 197.6 137 197 136.4 192C135 182 134 168 133 152C132.4 144 131 138 128 134L72 134C69 138 67.6 144 67 152C66 168 65 182 63.6 192C63 197 58 197.6 56 194C53 188 51 178 49 164C46 144 44 118 43 92C42 52 61 24 100 24Z" fill="${h.shade}"/>
        <path d="M100 26C135 26 154 52 153 92C152 118 150 144 147 164C145 178 143 188 140 194C138.6 197 135 196.4 134.6 192C133.4 182 132.4 168 131.4 152C130.8 144 129.6 138 127 133L73 133C70.4 138 69.2 144 68.6 152C67.6 168 66.6 182 65.4 192C65 196.4 61.4 197 60 194C57 188 55 178 53 164C50 144 48 118 47 92C46 52 65 26 100 26Z" fill="${h.base}"/>
        ${shine(['M53 128C52 146 51 166 50 182', 'M59 136C58 152 57 168 55 182', 'M147 128C148 146 149 166 150 182', 'M141 136C142 152 143 168 145 182'], h.light, 2.2, '.4')}
        ${shine(['M128 146C129 162 131 176 135 188', 'M72 146C71 162 69 176 65 188', 'M123 136C125 152 127 168 131 180', 'M77 136C75 152 73 168 69 180'], h.shade, 1.5, '.3')}
      </g>`;
    }
    if (style === 'pony') {
      return `<g class="hair-back">
        <path d="M144 46C165 51 179 71 178 94C177 118 166 138 149 152C142 158 132 154 136 145C149 131 157 112 155 95C153 79 147 66 136 58Z" fill="${h.shade}"/>
        <path d="M142 49C161 54 172 72 171 94C170 115 160 134 145 146C140 151 134 148 137 141C148 128 155 111 153 95C151 81 146 69 135 61Z" fill="${h.base}"/>
        ${shine(['M158 72C163 87 161 109 150 126', 'M151 64C156 78 155 94 148 108', 'M146 58C151 70 151 84 146 96'], h.light, 2.1, '.34')}
        ${shine(['M168 82C171 96 167 114 158 128', 'M140 56C146 64 150 74 152 84'], h.shade, 1.6, '.3')}
        <path d="M100 26C133 26 152 49 151 84C150 100 146 113 141 121C137 127 129 125 127 117L73 117C71 125 63 127 59 121C54 113 50 100 49 84C48 49 67 26 100 26Z" fill="${h.shade}"/>
        <path d="M100 27C130 27 148 47 149 82C148 98 145 111 140 118C136 124 129 122 127 115L73 115C71 122 64 124 60 118C55 111 52 98 51 82C52 47 70 27 100 27Z" fill="${h.base}"/>
        <path d="M100 27C124 27 140 40 146 60C138 48 125 42 112 44C104 45 96 48 88 46C77 44 66 49 59 60C63 40 77 27 100 27Z" fill="${h.light}" opacity=".2"/>
        <g class="hair-tie">
          <path d="M137 55q9-6 12 4-8 6-12 2Z" fill="#f3c4d1"/>
          <ellipse cx="144" cy="61.6" rx="5.4" ry="4.2" fill="#e9a8ba"/>
          <ellipse cx="144" cy="61.6" rx="2.2" ry="1.7" fill="#f8dbe2" opacity=".9"/>
        </g>
      </g>`;
    }
    if (style === 'half') {
      return `<g class="hair-back">
        <path d="M100 25C137 25 158 54 156 94C155 118 153 142 150 160C148 170 140 172 134 166C130 161 128 154 127 146L73 146C72 154 70 161 66 166C60 172 52 170 50 160C47 142 45 118 44 94C42 54 63 25 100 25Z" fill="${h.shade}"/>
        <path d="M100 27C134 27 154 54 152 93C151 116 149 140 146 158C144 166 139 168 135 163C132 158 130 152 129 144L71 144C70 152 68 158 65 163C61 168 56 166 54 158C51 140 49 116 48 93C46 54 66 27 100 27Z" fill="${h.base}"/>
        ${shine(['M51 132C50 146 49 156 47 164', 'M58 138C57 150 56 160 54 168', 'M149 132C150 146 151 156 153 164', 'M142 138C143 150 144 160 146 168'], h.light, 2.1, '.42')}
      </g>`;
    }
    // bob
    return `<g class="hair-back">
      <path d="M100 26C136 26 155 52 154 90C153 106 150 118 145 126C141 132 132 133 127 126C124 121 122 115 121 110L79 110C78 115 76 121 73 126C68 133 59 132 55 126C50 118 47 106 46 90C45 52 64 26 100 26Z" fill="${h.shade}"/>
      <path d="M100 27C134 27 152 52 151 89C150 104 147 116 143 124C139 130 132 130 128 124C125 119 123 113 122 108L78 108C77 113 75 119 72 124C68 130 61 130 57 124C53 116 50 104 49 89C48 52 66 27 100 27Z" fill="${h.base}"/>
      <path d="M100 27C124 27 141 40 147 62C140 50 127 44 113 46C104 47 96 50 88 48C77 46 67 52 60 62C64 41 79 27 100 27Z" fill="${h.light}" opacity=".2"/>
    </g>`;
  }

  /* 앞머리: 얼굴 테두리를 따라 부드럽게 감기는 '헤어 밴드' 형태.
     바깥 실루엣(관자놀이~정수리)과 안쪽 헤어라인이 모두 곡선으로 이어진다. */
  function girlHairFront(style, h) {
    if (style === 'long') {
      return `<g class="hair-front">
        <path d="M52 98C45 60 64 26 100 26C136 26 155 60 148 98C146 90 142 82 134 75C124 66 112 60 100 66C88 60 76 66 66 75C58 82 54 90 52 98Z" fill="${h.base}"/>
        <path d="M52 98C45 60 64 26 100 26C136 26 155 60 148 98C147 90 146 86 144 82C136 62 120 52 100 58C80 52 64 62 56 82C54 86 53 90 52 98Z" fill="${h.light}" opacity=".1"/>
        ${shine(['M70 34C79 29 89 27 98 28', 'M62 44C69 37 77 32 85 30', 'M120 30C130 33 137 39 142 47'], h.light, 2.4, '.4')}
        <path d="M100 31C101 40 101 50 100 60" stroke="${h.shade}" stroke-width="1.6" fill="none" opacity=".32" stroke-linecap="round"/>
        <path d="M53 66C47 84 45.6 104 49 120C52 134 58 146 61.6 157C63 161.4 67.6 161 68.4 155C69.2 149 64.6 138 63 127C60 111 57.6 92 58.4 76Z" fill="${h.base}"/>
        <path d="M147 66C153 84 154.4 104 151 120C148 134 142 146 138.4 157C137 161.4 132.4 161 131.6 155C130.8 149 135.4 138 137 127C140 111 142.4 92 141.6 76Z" fill="${h.base}"/>
        ${shine(['M55 86C52 104 54 124 59 138', 'M145 86C148 104 146 124 141 138'], h.light, 1.9, '.38')}
      </g>`;
    }
    if (style === 'pony') {
      return `<g class="hair-front">
        <path d="M52 100C45 60 64 26 100 26C136 26 155 60 148 100C146 90 142 80 134 72C124 63 111 58 100 64C89 58 76 63 66 72C58 80 54 90 52 100Z" fill="${h.base}"/>
        ${shine(['M68 34C77 29 87 27 96 28', 'M60 44C67 37 75 32 83 30'], h.light, 2.4, '.38')}
        <path d="M66 72C76 74 86 78 94 84" stroke="${h.shade}" stroke-width="1.7" fill="none" opacity=".26" stroke-linecap="round"/>
        ${SIDE_BOB_L}${SIDE_BOB_R}
        <path d="M56 68C52 84 52 104 56 120" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".22" stroke-linecap="round"/>
      </g>`;
    }
    if (style === 'half') {
      return `<g class="hair-front">
        <path d="M52 100C45 60 64 26 100 26C136 26 155 60 148 100C146 90 142 80 134 72C124 63 111 59 100 65C89 59 76 63 66 72C58 80 54 90 52 100Z" fill="${h.base}"/>
        ${shine(['M70 34C79 29 89 27 98 28', 'M62 44C69 37 77 32 85 30'], h.light, 2.4, '.36')}
        <ellipse cx="100" cy="21.6" rx="15" ry="11" fill="${h.base}"/>
        <path d="M87 21.6C89 15.8 96 12.6 103 13.8C110 15 115 20 114 25.8C110.6 31.2 90.4 30.8 87 25Z" fill="${h.light}" opacity=".26"/>
        <path d="M91 28.8q9 3.4 18 0" stroke="${h.base}" stroke-width="4.6" fill="none" stroke-linecap="round"/>
        <path d="M92.4 28.6q7.6 2.4 15.2 0" stroke="#f0b7c6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        ${SIDE_BOB_L}${SIDE_BOB_R}
      </g>`;
    }
    // bob — 이마를 부드럽게 덮는 둥근 앞머리
    return `<g class="hair-front">
      <path d="M52 100C45 60 64 26 100 26C136 26 155 60 148 100C146 92 142 84 135 77C126 69 114 65 106 68C103 69 101 71 100 73C99 71 97 69 94 68C86 65 74 69 65 77C58 84 54 92 52 100Z" fill="${h.base}"/>
      ${shine(['M70 35C79 30 89 28 98 29', 'M61 45C68 38 76 33 84 31', 'M120 31C129 34 136 40 141 48'], h.light, 2.4, '.4')}
      ${SIDE_BOB_L}${SIDE_BOB_R}
      <path d="M66 76C74 80 84 81 92 78" stroke="${h.shade}" stroke-width="1.5" fill="none" opacity=".2" stroke-linecap="round"/>
    </g>`;
  }

  /* =============== 남자 헤어 =============== */
  const BOY_CAP_BACK = 'M60 84C57 58 75 39 100 39C125 39 143 58 140 84C139 91 137.6 95 135 98C136 91 135 86 131 81C119 74 81 74 69 81C65 86 64 91 65 98C62.4 95 61 91 60 84Z';

  function boyHairBack(style, h) {
    if (style === 'perm') {
      return `<g class="hair-back">
        <path d="M100 24C113 18 127 23 133 32C147 29 158 41 156 53C166 61 166 76 156 84C160 96 152 107 140 107C136 117 124 121 114 115C106 121 94 121 86 115C76 121 64 117 60 107C48 107 40 96 44 84C34 76 34 61 44 53C42 41 53 29 67 32C73 23 87 18 100 24Z" fill="${h.shade}"/>
        <g fill="${h.base}">
          <circle cx="60" cy="58" r="12"/><circle cx="140" cy="58" r="12"/>
          <circle cx="59" cy="86" r="11"/><circle cx="141" cy="86" r="11"/>
          <circle cx="74" cy="103" r="10"/><circle cx="126" cy="103" r="10"/>
          <circle cx="100" cy="30" r="14"/>
        </g>
        ${shine(['M56 60c-4 8-4 18 0 26', 'M144 60c4 8 4 18 0 26'], h.light, 2.2, '.32')}
      </g>`;
    }
    return `<g class="hair-back"><path d="${BOY_CAP_BACK}" fill="${h.shade}"/></g>`;
  }

  function boyHairFront(style, h) {
    if (style === 'dandy') {
      // 댄디컷 — 눈썹 위까지 부드럽게 내려오는 차분한 앞머리 + 구레나룻
      return `<g class="hair-front">
        <path d="M100 29.5C130 29.5 148 49 147 78C146.6 88 145 97 142 104C140.4 107.4 136.4 107 135.4 103C136.6 95 136 87 132 82C128 77 121 70.4 113 71C105 71.6 97 73.4 89 72C81 70.8 73 73 68 78C64 82 62 89 62.6 96C61.6 100.4 57.4 100 55.6 95C51.6 87 49.4 78 49.4 68C50 44 70.5 29.5 100 29.5Z" fill="${h.base}"/>
        <path d="M100 31C128 31 146 46 148 66C142 55 131 50 118 52C108 53 100 57 94 61C87 56 77 54 68 59C60 64 54 71 50 80C49 52 73 31 100 31Z" fill="${h.light}" opacity=".2"/>
        ${shine(['M78 54c-5 6-7 12-7 18', 'M122 54c5 6 7 12 7 18'], h.shade, 1.8, '.2')}
      </g>`;
    }
    if (style === 'part') {
      // 가르마 — 6:4로 갈라 한쪽 이마를 드러내고 옆으로 넘긴 웨이브 앞머리
      return `<g class="hair-front">
        <path d="M100 30C130 30 148 50 147 79C146.5 89 145 97 142 104C140.5 107.4 136.6 107 135.6 103C136.6 95 136 87 132.5 82C129 77 122 75 114 76C106 77 100 80 94 81C88 82 82 79 78 74C73 68 70 58 70 46C64 50 58 60 55 72C53.4 80 52 88 51.6 96C50.4 100.6 46.6 99.6 45.6 93.6C43.6 78 45.6 52 57 42C71 32 85 30 100 30Z" fill="${h.base}"/>
        <path d="M100 31C127 31 145 47 147 72C141 60 131 54 120 55C109 56 102 61 99 67C95 59 88 54 79 53C69 52 59 58 52 68C50 55 55 43 64 37C75 32 87 31 100 31Z" fill="${h.light}" opacity=".2"/>
        <path d="M81.6 40C79.4 50 78 60 77.8 68" stroke="${h.shade}" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/>
        <path d="M83.4 40C82 48 81.2 56 81.4 64" stroke="${h.light}" stroke-width="1.4" fill="none" opacity=".32" stroke-linecap="round"/>
        <path d="M86 34C92 38 96 42 98 48" stroke="${h.light}" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/>
        ${shine(['M134 50c6 7 9 16 8 25'], h.shade, 1.6, '.24')}
      </g>`;
    }
    if (style === 'perm') {
      // 부드러운 펌 — 볼륨 있는 S/C컬 텍스처
      return `<g class="hair-front">
        <path d="M100 29C132 29 151 49 150 80C149.5 90 148 98 145 105C143.5 108 140 108 139 104C140 96 139 88 135 83C131 78 126 79 123 83C120 87 114 87 111 83C108 79 102 79 99 83C96 87 90 87 87 83C84 79 79 78 75 82C70 87 67 94 66.4 102C64.8 106 60 105 58.6 101C54.6 94 51.4 86 50.6 78C51.4 46 70 29 100 29Z" fill="${h.base}"/>
        <path d="M100 30C129 30 148 47 149 74C143 60 132 53 120 55C110 57 104 62 100 68C96 61 88 56 78 57C67 58 58 65 52 76C52 48 72 30 100 30Z" fill="${h.light}" opacity=".2"/>
        ${shine(['M74 54c-6 4-9 10-9 17', 'M89 47c-5 4-6 9-5 14', 'M111 48c5 4 6 9 5 14', 'M126 54c6 4 9 10 9 17'], h.shade, 2, '.26')}
        <g fill="${h.base}">
          <circle cx="62" cy="78" r="6"/><circle cx="138" cy="78" r="6"/>
        </g>
        <circle cx="62" cy="78" r="2.6" fill="${h.light}" opacity=".36"/>
        <circle cx="138" cy="78" r="2.6" fill="${h.light}" opacity=".36"/>
      </g>`;
    }
    // 숏컷 — 정수리가 낮고 귀·이마가 시원하게 드러나는 짧은 크롭
    return `<g class="hair-front">
      <path d="M100 33C127 33 144 50 143.4 72C143.2 77 142.4 80 141 83C140.2 78 138.6 74 136.6 71.4C133.6 67.6 128 68 124.6 70.4C121 73 116 72 113.4 68.8C110.4 65 105 64.4 101.4 67.4C97.8 70.4 92.4 71.4 88 70C84 68.6 78 68 74 71C70 74 66.6 76.4 65 81C63.4 84.6 58.6 85 56.4 81C52 73 49 64 50.6 55C54.4 42 72 33 100 33Z" fill="${h.base}"/>
      <path d="M100 34C125 34 142 48 143 70C138 58 128 52 117 53C107 54 101 58 98 62C92 56 83 54 74 57C66 60 59 66 54 76C53 52 76 34 100 34Z" fill="${h.light}" opacity=".2"/>
      ${shine(['M92 43c-3 5-4 10-3 15', 'M112 44c3 5 4 10 3 15'], h.shade, 1.7, '.24')}
    </g>`;
  }

  /* ---------------- 액세서리 ---------------- */
  function renderAcc(acc) {
    if (acc === 'nightcap') {
      return `<g class="acc acc-nightcap">
        <!-- 살랑이는 수면모자: 낮게 눌러쓴 챙 + 오른쪽으로 툭 떨어지는 끝동 -->
        <path d="M60 56C62 30 78 12 98 8C118 4 136 12 141 25C144 33 140 40 133 41C127 42 121 39 118 34C113 27 103 23 92 27C80 32 71 42 69 57Z" fill="#ddcff8"/>
        <path d="M60 56C62 30 78 12 98 8C114 5 130 10 138 20C126 14 112 15 100 22C86 30 75 42 69 57Z" fill="#efe6ff" opacity=".8"/>
        <path d="M72 52c3-14 12-26 24-32" stroke="#f9f4ff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/>
        <path d="M96 22c6-4 14-5 20-2" stroke="#c9b8ea" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".5"/>
        <path d="M58 55C72 48 86 45 100 45C114 45 128 49 142 55L141 62C127 55 114 51 100 51C86 51 72 55 58 62Z" fill="#f4eeff"/>
        <path d="M58 55C72 48 86 45 100 45C114 45 128 49 142 55" stroke="#fffaff" stroke-width="1.4" fill="none" opacity=".8"/>
        <circle cx="140" cy="22" r="7.6" fill="#fff8e8" stroke="#f0e0c4" stroke-width="1.2"/>
        <path d="M136.6 20.6q3.4-2.6 6.8 0" stroke="#efe1c8" stroke-width="1.2" fill="none" stroke-linecap="round"/>
        <circle cx="137.6" cy="24" r="1.2" fill="#f6e9cf" opacity=".8"/>
      </g>`;
    }
    if (acc === 'ribbon') {
      return `<g class="acc acc-ribbon">
        <path d="M136 44q-15-9-18 3 8 8.4 18 2.6Z" fill="#f2aebf"/>
        <path d="M140 44q15-9 18 3-8 8.4-18 2.6Z" fill="#f2aebf"/>
        <path d="M136 44q-7-4-10.6-.6" stroke="#f9d2db" stroke-width="1.6" fill="none"/>
        <path d="M140 44q7-4 10.6-.6" stroke="#f9d2db" stroke-width="1.6" fill="none"/>
        <circle cx="138" cy="47" r="4.4" fill="#e88fa6"/>
        <circle cx="136.6" cy="45.8" r="1.3" fill="#f9c9d4" opacity=".9"/>
      </g>`;
    }
    if (acc === 'starpin') {
      return `<g class="acc acc-starpin">
        <path d="M62 50.4l2.4 5.4 5.6 2.4-5.6 2.4-2.4 5.4-2.4-5.4-5.6-2.4 5.6-2.4Z" fill="#f8dc9c" stroke="#eec87e" stroke-width="1"/>
        <circle cx="62" cy="58" r="1.5" fill="#fff8e2"/>
        <circle cx="70" cy="47" r="1.5" fill="#f8dc9c" opacity=".8"/>
      </g>`;
    }
    return '';
  }

  /* ---------------- 소품 ---------------- */
  function renderProp(prop) {
    if (prop === 'doll') {
      return `<g class="prop prop-doll">
        <ellipse cx="163" cy="203" rx="15" ry="4" fill="#2a1e44" opacity=".18"/>
        <ellipse cx="163" cy="192" rx="13" ry="13.6" fill="#f2d9b6"/>
        <ellipse cx="163" cy="194" rx="8" ry="8.4" fill="#f9ecd8"/>
        <circle cx="152" cy="155" r="5.6" fill="#f2d9b6"/><circle cx="174" cy="155" r="5.6" fill="#f2d9b6"/>
        <circle cx="152.4" cy="155.4" r="2.6" fill="#e8c4a0"/><circle cx="173.6" cy="155.4" r="2.6" fill="#e8c4a0"/>
        <circle cx="163" cy="163" r="13.6" fill="#f7e6cd"/>
        <path d="M158 152c2-3 8-3 10 0" stroke="#ebd0ad" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <circle cx="158.4" cy="161.6" r="1.8" fill="#6a5370"/><circle cx="167.6" cy="161.6" r="1.8" fill="#6a5370"/>
        <path d="M160.4 168q2.6 3.4 5.4 0" stroke="#6a5370" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <ellipse cx="153.4" cy="166.4" rx="2" ry="1.2" fill="#f0a9b8" opacity=".6"/>
        <ellipse cx="172.6" cy="166.4" rx="2" ry="1.2" fill="#f0a9b8" opacity=".6"/>
        <ellipse cx="156" cy="187" rx="4.6" ry="5.4" fill="#f2d9b6" transform="rotate(18 156 187)"/>
        <ellipse cx="170" cy="187" rx="4.6" ry="5.4" fill="#f2d9b6" transform="rotate(-18 170 187)"/>
        <path d="M157 178q6 3.4 12 0" stroke="#e3c9a6" stroke-width="1.6" fill="none"/>
        <circle cx="163" cy="182.4" r="2" fill="#c9a273" opacity=".8"/>
      </g>`;
    }
    if (prop === 'book') {
      return `<g class="prop prop-book">
        <g transform="rotate(-12 154 178)">
          <rect x="134" y="156" width="40" height="31" rx="3.4" fill="#b3a0dd"/>
          <rect x="134" y="156" width="9" height="31" rx="3.4" fill="#9c86cf"/>
          <rect x="140" y="159" width="31" height="25" rx="2.4" fill="#fffaf0"/>
          <path d="M155.6 159v25" stroke="#e6d9bf" stroke-width="1.3"/>
          <path d="M144 166h8M144 170.4h6M159 166h8M159 170.4h6M144 174.8h5" stroke="#dccdb4" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M163 152v6" stroke="#f0b7c6" stroke-width="2" stroke-linecap="round"/>
        </g>
      </g>`;
    }
    if (prop === 'mug') {
      return `<g class="prop prop-mug">
        <ellipse cx="150" cy="196" rx="13" ry="3.4" fill="#2a1e44" opacity=".16"/>
        <path d="M139 170h23v19a7.4 7.4 0 0 1-7.4 7.4h-8.2a7.4 7.4 0 0 1-7.4-7.4Z" fill="#f9e8cd" stroke="#e6cda6" stroke-width="1.3"/>
        <path d="M162 174h3.8a6.2 6.2 0 0 1 0 12.4H162" stroke="#e6cda6" stroke-width="2.6" fill="none"/>
        <path d="M139 178h23" stroke="#efd9b8" stroke-width="1.3" opacity=".9"/>
        <path d="M146 163q3.2-4 0-8M154 163q3.2-4 0-8" stroke="#dcc8ab" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".85"/>
      </g>`;
    }
    if (prop === 'flower') {
      return `<g class="prop prop-flower">
        <ellipse cx="154" cy="204" rx="9" ry="2.6" fill="#2a1e44" opacity=".14"/>
        <path d="M150 203h8l-1.2-8h-5.6Z" fill="#e3c9a6"/>
        <path d="M154 195c-1-10 1-16 4-22" stroke="#8fb79b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M155 188c-6-2-9-6-9-10 5 0 8 3 9 10Z" fill="#a6cbb0"/>
        <g transform="translate(158 168)">
          <circle cx="0" cy="-8.6" r="6" fill="#f8cfd9"/><circle cx="8.2" cy="-2.8" r="6" fill="#f8cfd9"/>
          <circle cx="5" cy="7" r="6" fill="#f8cfd9"/><circle cx="-5" cy="7" r="6" fill="#f8cfd9"/>
          <circle cx="-8.2" cy="-2.8" r="6" fill="#f8cfd9"/><circle cx="0" cy="0" r="4.2" fill="#f7dca0"/>
        </g>
      </g>`;
    }
    return '';
  }

  /* ---------------- 몸통 공통 헬퍼 ---------------- */
  function hand(skin, x, y) {
    return `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="5.2" fill="${skin.base}"/>
      <ellipse cx="${x + 4.2}" cy="${y - 1.6}" rx="2" ry="2.7" fill="${skin.base}" transform="rotate(-22 ${x + 4.2} ${y - 1.6})"/>
      <path d="M${x - 2.4} ${y + 2}q2.4 1.7 4.8 .2" stroke="${skin.line}" stroke-width="1" fill="none" opacity=".4"/>`;
  }

  /* 여자 몸통: 잠옷 원피스 */
  function renderBody(o) {
    const outfit = OUTFIT[o.outfit] || OUTFIT.star;
    const skin = SKIN[o.skin] || SKIN.peach;
    const shoe = SHOE[o.outfit] || SHOE.star;
    const legs = !!o.legs;
    const id = 'ch' + (++uid);
    const knit = o.outfit === 'knit';
    const torso = 'M100 127C88 127 77 131 71.5 138C67 144 66 152 67.4 160C69 169 68 178 65.6 186C64.4 190.4 66.6 193.4 70.4 193.6C78 194.2 122 194.2 129.6 193.6C133.4 193.4 135.6 190.4 134.4 186C132 178 131 169 132.6 160C134 152 133 144 128.5 138C123 131 112 127 100 127Z';

    let pattern = '';
    if (o.outfit === 'star') {
      pattern = `<g fill="${outfit.pattern}" opacity=".95">
        <path d="m80 164 1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8Z"/>
        <path d="m122 176 1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4Z"/>
        <path d="m100 184 1.1 2.6 2.6 1.1-2.6 1.1-1.1 2.6-1.1-2.6-2.6-1.1 2.6-1.1Z"/>
        <path d="m120 152 1.1 2.6 2.6 1.1-2.6 1.1-1.1 2.6-1.1-2.6-2.6-1.1 2.6-1.1Z"/>
        <path d="m77 187 1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1Z"/></g>`;
    } else if (o.outfit === 'cloud') {
      pattern = `<g fill="${outfit.pattern}" opacity=".96">
        <g transform="translate(80 168)"><ellipse cx="0" cy="0" rx="9.4" ry="5"/><ellipse cx="8.6" cy="-3.4" rx="6.6" ry="4.4"/><ellipse cx="-8.4" cy="-3" rx="5.6" ry="3.8"/></g>
        <g transform="translate(121 183)"><ellipse cx="0" cy="0" rx="8" ry="4.4"/><ellipse cx="6.8" cy="-3" rx="5.2" ry="3.6"/></g>
        <g transform="translate(121 154)"><ellipse cx="0" cy="0" rx="6" ry="3.4"/><ellipse cx="5" cy="-2.4" rx="4" ry="2.8"/></g></g>`;
    } else if (o.outfit === 'mint') {
      pattern = `<g fill="${outfit.pattern}" opacity=".85">
        <circle cx="79" cy="161" r="2.6"/><circle cx="120" cy="171" r="2.3"/><circle cx="96" cy="184" r="2.1"/>
        <circle cx="86" cy="188" r="1.8"/><circle cx="121" cy="154" r="1.8"/></g>`;
    } else {
      pattern = `<g stroke="${outfit.fill2}" stroke-width="1.4" opacity=".75" stroke-linecap="round">
        <path d="M78 152v42M85 149v46M92 147v48M108 147v48M115 149v46M122 152v42"/></g>`;
    }

    const collar = knit
      ? `<path d="M86.6 129.4c1.4 7.6 6.6 12 13.4 12s12-4.4 13.4-12l-1.6-2.2c-4 3.6-8.4 5.4-11.8 5.4s-7.8-1.8-11.8-5.4Z" fill="${outfit.cuff}"/>
         <path d="M88.4 130c3.4 4.6 7.4 7 11.6 7s8.2-2.4 11.6-7" stroke="${outfit.fill2}" stroke-width="1.1" fill="none" opacity=".8"/>
         <path d="M68 191.4h64" stroke="${outfit.fill2}" stroke-width="1.2" opacity=".5"/>`
      : `<path d="M87 129.4q13 14 26 0" fill="none" stroke="${outfit.cuff}" stroke-width="4.2" stroke-linecap="round"/>
         <path d="M89.6 130.6q10.4 10.6 20.8 0" fill="none" stroke="${outfit.fill2}" stroke-width="1" opacity=".5"/>
         <circle cx="100" cy="152" r="2" fill="${outfit.cuff}"/>
         <circle cx="100" cy="165" r="2" fill="${outfit.cuff}"/>
         <circle cx="100" cy="178" r="2" fill="${outfit.cuff}"/>`;

    return `<defs><clipPath id="${id}body"><path d="${torso}"/></clipPath></defs>
      ${legs ? `<g class="legs">
        <g class="leg leg-l" style="transform-origin:87px 182px"><rect x="79.6" y="176" width="15.2" height="27" rx="7" fill="${skin.shade}"/>
          <ellipse cx="87.2" cy="202.6" rx="3.2" ry="2.4" fill="${skin.base}" opacity=".5"/>
          <path d="M76.2 200h22c0 5.8-4.5 9.4-11 9.4S76.2 205.8 76.2 200Z" fill="${shoe}"/>
          <path d="M77 200.4h20.4" stroke="#fffaf0" stroke-width="1.2" opacity=".28"/></g>
        <g class="leg leg-r" style="transform-origin:113px 182px"><rect x="105.4" y="176" width="15.2" height="27" rx="7" fill="${skin.shade}"/>
          <ellipse cx="112.8" cy="202.6" rx="3.2" ry="2.4" fill="${skin.base}" opacity=".5"/>
          <path d="M101.8 200h22c0 5.8-4.5 9.4-11 9.4S101.8 205.8 101.8 200Z" fill="${shoe}"/>
          <path d="M102.6 200.4h20.4" stroke="#fffaf0" stroke-width="1.2" opacity=".28"/></g>
      </g>` : ''}

      <g class="body">
        <path d="${torso}" fill="${outfit.fill}"/>
        <g clip-path="url(#${id}body)">
          ${pattern}
          <path d="M62 136h76v9H62Z" fill="${outfit.fill2}" opacity=".32"/>
          <path d="M58 187h84v10H58Z" fill="${outfit.fill2}" opacity=".32"/>
          <path d="M89 132c-2 22-4 42-6 58" stroke="${outfit.deep}" stroke-width="1.1" fill="none" opacity=".16"/>
          <path d="M111 132c2 22 4 42 6 58" stroke="${outfit.deep}" stroke-width="1.1" fill="none" opacity=".16"/>
        </g>
        <path d="M66 191c22 1.6 46 1.6 68 0" stroke="${outfit.deep}" stroke-width="1.3" fill="none" opacity=".38"/>
        <path d="M67.8 186.4c21 2 43.4 2 64.4 0" stroke="${outfit.fill2}" stroke-width="3.4" fill="none" opacity=".5"/>
        <path d="M68.6 166c20 2.4 42.8 2.4 62.8 0" stroke="${outfit.fill2}" stroke-width="1.2" fill="none" opacity=".3"/>
        ${collar}
        <!-- 소매 + 손 -->
        <g class="arm arm-l">
          <path d="M73.6 133.6C66.4 136 60.8 142.4 58.8 150.4C57.2 156.6 57.8 165.6 59.4 172C60.4 176.2 64.8 176.6 66.2 172.4C67.8 167.6 66.8 161 67.6 155C68.4 148.6 70.8 143 76 139.6Z" fill="${outfit.fill}"/>
          <path d="M61.6 150c-2 7-1.8 14 .4 19.6" stroke="${outfit.fill2}" stroke-width="3.2" fill="none" opacity=".38"/>
          <path d="M59.6 152c-1 6.4-.4 12.6 1.4 17.6" stroke="${outfit.deep}" stroke-width="1.2" fill="none" opacity=".24"/>
          <path d="M68.4 146c-2 6-2.6 12-1.6 17" stroke="${outfit.deep}" stroke-width="1" fill="none" opacity=".18"/>
          <ellipse cx="63" cy="172.8" rx="5.8" ry="3.2" fill="${outfit.cuff}" transform="rotate(-12 63 172.8)"/>
          ${hand(skin, 62.8, 178.8)}
        </g>
        <g class="arm arm-r">
          <g transform="translate(200 0) scale(-1 1)">
            <path d="M73.6 133.6C66.4 136 60.8 142.4 58.8 150.4C57.2 156.6 57.8 165.6 59.4 172C60.4 176.2 64.8 176.6 66.2 172.4C67.8 167.6 66.8 161 67.6 155C68.4 148.6 70.8 143 76 139.6Z" fill="${outfit.fill}"/>
            <path d="M73.6 133.6C66.4 136 60.8 142.4 58.8 150.4C57.2 156.6 57.8 165.6 59.4 172C60.4 176.2 64.8 176.6 66.2 172.4C67.8 167.6 66.8 161 67.6 155C68.4 148.6 70.8 143 76 139.6Z" fill="${outfit.fill2}" opacity=".32"/>
            <path d="M59.6 152c-1 6.4-.4 12.6 1.4 17.6" stroke="${outfit.deep}" stroke-width="1.2" fill="none" opacity=".3"/>
            <path d="M68.4 146c-2 6-2.6 12-1.6 17" stroke="${outfit.deep}" stroke-width="1" fill="none" opacity=".22"/>
            <ellipse cx="63" cy="172.8" rx="5.8" ry="3.2" fill="${outfit.cuff}" transform="rotate(-12 63 172.8)"/>
            <g transform="scale(-1 1) translate(-125.6 0)">${hand(skin, 62.8, 178.8)}</g>
          </g>
        </g>
      </g>`;
  }

  /* ---------------- 남자 몸통: 파자마 셔츠 + 바지 ---------------- */
  function renderBoyBody(o) {
    const outfit = OUTFIT[o.outfit] || OUTFIT.star;
    const skin = SKIN[o.skin] || SKIN.peach;
    const shoe = SHOE[o.outfit] || SHOE.star;
    const pants = TROUSER[o.outfit] || TROUSER.star;
    const id = 'ch' + (++uid);
    const knit = o.outfit === 'knit';
    const torso = 'M100 128C89 128 78.5 132 72.5 138.6C66.6 145.2 65 154 66 162.6L66.6 181C66.7 184.6 69.4 187 73 187H127C130.6 187 133.3 184.6 133.4 181L134 162.6C135 154 133.4 145.2 127.5 138.6C121.5 132 111 128 100 128Z';

    let pattern = '';
    if (o.outfit === 'star') {
      pattern = `<g fill="${outfit.pattern}" opacity=".92">
        <path d="m84 158 1.5 3.4 3.4 1.5-3.4 1.5-1.5 3.4-1.5-3.4-3.4-1.5 3.4-1.5Z"/>
        <path d="m117 166 1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3Z"/>
        <path d="m110 180 1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1Z"/>
        <path d="m80 176 1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1Z"/></g>`;
    } else if (o.outfit === 'cloud') {
      pattern = `<g fill="${outfit.pattern}" opacity=".96">
        <g transform="translate(85 163)"><ellipse cx="0" cy="0" rx="7.4" ry="4"/><ellipse cx="6.4" cy="-2.8" rx="5" ry="3.4"/></g>
        <g transform="translate(115 175)"><ellipse cx="0" cy="0" rx="6.4" ry="3.6"/><ellipse cx="5.4" cy="-2.4" rx="4.4" ry="3"/></g>
        <g transform="translate(112 152)"><ellipse cx="0" cy="0" rx="5.2" ry="3"/></g></g>`;
    } else if (o.outfit === 'mint') {
      pattern = `<g fill="${outfit.pattern}" opacity=".82">
        <circle cx="86" cy="156" r="2.2"/><circle cx="116" cy="164" r="2"/><circle cx="108" cy="180" r="1.9"/>
        <circle cx="84" cy="180" r="1.7"/></g>`;
    } else {
      pattern = `<g stroke="${outfit.fill2}" stroke-width="1.3" opacity=".7" stroke-linecap="round">
        <path d="M72 152v36M77.4 149v40M82.8 147v42M88.2 146v43M111.8 146v43M117.2 147v42M122.6 149v40M128 152v36"/></g>`;
    }

    const collar = knit
      ? `<path d="M87.6 129.6c1.6 6.6 6.4 10.4 12.4 10.4s10.8-3.8 12.4-10.4l-1.4-1.6c-3.6 3-7.2 4.4-11 4.4s-7.4-1.4-11-4.4Z" fill="${outfit.cuff}"/>
         <path d="M89.6 130.4c3 3.8 6.4 5.8 10.4 5.8s7.4-2 10.4-5.8" stroke="${outfit.fill2}" stroke-width="1" fill="none" opacity=".7"/>
         <path d="M68 183h64" stroke="${outfit.fill2}" stroke-width="1.2" opacity=".45"/>`
      : `<path d="M89.6 129.4l10.4 11 10.4-11" fill="none" stroke="${outfit.cuff}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M89.6 129.4l-2.6-3.2 5.4-1.2M110.4 129.4l2.6-3.2-5.4-1.2" fill="${outfit.cuff}" opacity=".9"/>`;

    const placket = `<path d="M100 141v38" stroke="${outfit.deep}" stroke-width="1.1" opacity=".42"/>
      ${[153, 165, 177].map((y) => `<circle cx="100" cy="${y}" r="1.9" fill="${outfit.cuff}"/>
        <circle cx="100" cy="${y}" r="1.9" fill="none" stroke="${outfit.fill2}" stroke-width=".6" opacity=".6"/>`).join('')}`;

    return `<defs><clipPath id="${id}boybody"><path d="${torso}"/></clipPath></defs>
      <!-- 바지: 허리 → 두 갈래 다리 -->
      <g class="trousers">
        <path d="M72 176h56c2.4 0 4 1.6 4 4v9c0 2.4-1.6 4-4 4H72c-2.4 0-4-1.6-4-4v-9c0-2.4 1.6-4 4-4Z" fill="${pants.fill}"/>
        <path d="M69 184.4h62" stroke="${pants.shade}" stroke-width="1.1" opacity=".5"/>
        <g class="leg leg-l" style="transform-origin:87px 184px">
          <path d="M75 190h23v9.6c0 3-2.4 5.4-5.4 5.4H79.4c-3 0-5.4-2.4-5.4-5.4Z" fill="${pants.fill}"/>
          <path d="M76 202h19" stroke="${pants.shade}" stroke-width="1.1" opacity=".4"/>
          <path d="M73.6 202.6h24c0 5-4 8-12 8s-12-3-12-8Z" fill="${shoe}"/>
          <path d="M74.6 203h22" stroke="#fffaf0" stroke-width="1.1" opacity=".22"/>
        </g>
        <g class="leg leg-r" style="transform-origin:113px 184px">
          <path d="M102 190h23v9.6c0 3-2.4 5.4-5.4 5.4h-12.2c-3 0-5.4-2.4-5.4-5.4Z" fill="${pants.fill}"/>
          <path d="M105 202h19" stroke="${pants.shade}" stroke-width="1.1" opacity=".4"/>
          <path d="M102.4 202.6h24c0 5-4 8-12 8s-12-3-12-8Z" fill="${shoe}"/>
          <path d="M103.4 203h22" stroke="#fffaf0" stroke-width="1.1" opacity=".22"/>
        </g>
      </g>

      <g class="body">
        <path d="${torso}" fill="${outfit.fill}"/>
        <g clip-path="url(#${id}boybody)">
          ${pattern}
          <path d="M64 134h72v8H64Z" fill="${outfit.fill2}" opacity=".28"/>
          <path d="M64 180h72v9H64Z" fill="${outfit.fill2}" opacity=".3"/>
          <path d="M76 137c-2 16-2 30 0 42" stroke="${outfit.deep}" stroke-width="1.1" fill="none" opacity=".14"/>
          <path d="M124 137c2 16 2 30 0 42" stroke="${outfit.deep}" stroke-width="1.1" fill="none" opacity=".14"/>
        </g>
        ${collar}
        ${placket}
        <!-- 소매 + 손 -->
        <g class="arm arm-l">
          <path d="M78 132C70.4 135.4 65.4 142 64.4 149.4C63.4 156.4 64.4 163.4 66.4 168.6C67.4 171.4 70.6 171.2 71.4 168.2C72.6 163.8 71.6 158.8 72.2 154C72.8 148 75 143.8 79.6 140.8Z" fill="${outfit.fill}"/>
          <path d="M65.4 151c-.8 6-.2 11.6 1.4 16" stroke="${outfit.deep}" stroke-width="1.1" fill="none" opacity=".3"/>
          <ellipse cx="69.2" cy="168.4" rx="5.4" ry="3" fill="${outfit.cuff}" transform="rotate(-12 69.2 168.4)"/>
          ${hand(skin, 68.6, 174)}
        </g>
        <g class="arm arm-r">
          <g transform="translate(200 0) scale(-1 1)">
            <path d="M76 132.6C69 135.6 64.4 141.6 63.6 149.6C63 155.4 63.8 162 65.8 167.4C66.8 170.2 70 170 70.8 167C72 162.8 71 158 71.6 153.4C72.2 148 74.4 143.6 78.4 140.4Z" fill="${outfit.fill}"/>
            <path d="M64.4 148.6c-1 6-.4 11.6 1.2 16.4" stroke="${outfit.fill2}" stroke-width="1.1" fill="none" opacity=".4"/>
            <ellipse cx="68.2" cy="167.4" rx="5.4" ry="3" fill="${outfit.cuff}" transform="rotate(-12 68.2 167.4)"/>
            <g transform="scale(-1 1) translate(-137.2 0)">${hand(skin, 68.6, 174)}</g>
          </g>
        </g>
      </g>`;
  }

  /* ---------------- 눈물 ---------------- */
  const TEARS = `
    <ellipse class="tear t1" cx="85" cy="100" rx="3" ry="4.6" fill="#cfe8ff"/>
    <ellipse class="tear t2" cx="121" cy="101.4" rx="2.8" ry="4.2" fill="#cfe8ff"/>
    <ellipse class="tear t3" cx="81" cy="104" rx="2.3" ry="3.4" fill="#cfe8ff"/>
    <ellipse class="tear t4" cx="125" cy="99" rx="2.1" ry="3" fill="#cfe8ff"/>
    <circle class="tear-shine" cx="84" cy="98.6" r=".9" fill="#ffffff" opacity=".85"/>
    <circle class="tear-shine" cx="120" cy="100" r=".85" fill="#ffffff" opacity=".85"/>`;

  /* ---------------- 전체 ---------------- */
  function renderCharacter(o) {
    o = o || {};
    const hair = HAIR[o.hairColor] || HAIR.chestnut;
    const skin = SKIN[o.skin] || SKIN.peach;
    const eyes = o.eyes || 'awake';
    const mood = o.mood || 'awake';
    const gender = o.gender === 'boy' ? 'boy' : 'girl';
    const boy = gender === 'boy';
    const blush = o.blush === undefined ? !boy : o.blush !== false;
    const style = boy
      ? (BOY_STYLES.includes(o.hairStyle) ? o.hairStyle : 'shortcut')
      : (GIRL_STYLES.includes(o.hairStyle) ? o.hairStyle : 'bob');
    const id = 'ch' + (++uid);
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
            : isWipe ? 'sniff' : (eyes === 'sleepy' ? 'sleepy' : eyes);
    const legs = !!o.legs;
    const cheekY = boy ? 103 : 103.6;
    const blushOp = (mood === 'happy' || isCalm) ? '.5' : (eyes === 'sparkle' ? '.45' : '.33');

    return `<svg class="char char-${mood} char-${gender}" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="달빛 친구">
      <defs>
        <radialGradient id="${id}glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#fff3d0" stop-opacity=".5"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${id}blush" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#f4909f" stop-opacity=".6"/><stop offset="1" stop-color="#f4909f" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${id}fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${skin.shade}" stop-opacity=".7"/><stop offset="1" stop-color="${skin.shade}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${o.halo ? `<circle cx="100" cy="108" r="98" fill="url(#${id}glow)"/>` : ''}

      ${boy ? boyHairBack(style, hair) : girlHairBack(style, hair)}

      <!-- 목 -->
      <path d="${NECK}" fill="${skin.base}"/>
      <path d="M92 112h16v8H92Z" fill="url(#${id}fade)"/>

      ${boy ? renderBoyBody({ ...o, gender }) : renderBody({ ...o, legs, gender })}

      <!-- 머리 -->
      <g class="head">
        <!-- 귀 -->
        <g class="ears">
          <ellipse cx="${boy ? 52.8 : 54.6}" cy="${boy ? 91.4 : 90.8}" rx="${boy ? 5 : 5}" ry="${boy ? 6.9 : 7.4}" fill="${skin.base}"/>
          <ellipse cx="${boy ? 54.4 : 56.2}" cy="${boy ? 91.4 : 90.8}" rx="2" ry="3.8" fill="${skin.shade}" opacity=".45"/>
          <ellipse cx="${boy ? 147.2 : 145.4}" cy="${boy ? 91.4 : 90.8}" rx="${boy ? 5 : 5}" ry="${boy ? 6.9 : 7.4}" fill="${skin.base}"/>
          <ellipse cx="${boy ? 145.6 : 143.8}" cy="${boy ? 91.4 : 90.8}" rx="2" ry="3.8" fill="${skin.shade}" opacity=".45"/>
        </g>
        <path d="${boy ? HEAD_B : HEAD_G}" fill="${skin.base}"/>
        <!-- 볼·이마 음영 -->
        <ellipse cx="100" cy="70" rx="24" ry="11" fill="${skin.hi}" opacity=".3"/>
        <ellipse cx="100" cy="99" rx="28" ry="15" fill="${skin.hi}" opacity=".22"/>
        <path d="M62 96c2 12 8 20 16 25-3 2-8 1-11-2-5-6-7-15-5-23Z" fill="${skin.shade}" opacity=".22"/>
        <path d="M138 96c-2 12-8 20-16 25 3 2 8 1 11-2 5-6 7-15 5-23Z" fill="${skin.shade}" opacity=".22"/>
        ${renderEyes(eyeKind, boy, hair)}
        <path d="M98.4 103.2q1.8 2 3.4 .3" stroke="${skin.line}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".5"/>
        ${renderMouth(mouthKind)}
        ${blush ? `<g class="blush" opacity="${blushOp}">
          <ellipse cx="72.6" cy="${cheekY}" rx="10" ry="5.8" fill="url(#${id}blush)"/>
          <ellipse cx="127.4" cy="${cheekY}" rx="10" ry="5.8" fill="url(#${id}blush)"/>
          ${boy ? '' : `<path d="M67.8 ${cheekY - 2.2}l-1.8 3M72.4 ${cheekY - 2.8}l-1.8 3.2M77 ${cheekY - 2.4}l-1.8 3" stroke="#e98a9c" stroke-width="1" opacity=".4" stroke-linecap="round"/>`}
        </g>` : ''}
        ${isCry ? `<g class="tears">${TEARS}</g>` : ''}
        ${boy ? boyHairFront(style, hair) : girlHairFront(style, hair)}
        ${renderAcc(o.acc)}
        ${isWipe ? `<g class="wipe-hand" transform="rotate(-14 132 98)">
          <ellipse cx="131" cy="99" rx="7.6" ry="6.2" fill="${skin.base}"/>
          <path d="M136.6 104c4.4 2 6.2 4.4 5.2 8.2" stroke="${skin.line}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".6"/>
          <path d="M125.4 93.6c2.6-1.8 5.4-1.8 8-.8" stroke="${skin.line}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".45"/>
        </g>` : ''}
      </g>

      ${renderProp(o.prop)}

      ${mood === 'happy' || isCalm ? `<g class="sparkle">
        <path d="M153 68l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2Z" fill="#f9dc9f"/>
        <path d="M42 90l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6Z" fill="#f9dc9f" opacity=".85"/>
      </g>` : ''}
      ${eyes === 'sparkle' && !isAsleep && !isCry && !isCalm ? `<g class="sparkle">
        <path d="M148 66l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8Z" fill="#f9dc9f" opacity=".9"/>
        <path d="M49 104l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4Z" fill="#f9dc9f" opacity=".8"/>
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
