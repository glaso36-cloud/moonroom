# 달빛방 사운드 · 폰트 출처 (CC0 / OFL)

`assets/audio/*.mp3` 는 모두 **CC0 1.0 (퍼블릭 도메인 헌정)** 또는 그에 준하는 무저작권 소재를
가공한 파일입니다. 상업적 사용·수정·재배포에 제약이 없고 출처 표기도 필요하지 않습니다.
(아래에 남긴 출처는 나중에 확인할 수 있도록 기록용으로 적어 둔 것입니다.)

## 오디오

| 파일 | 원본 (CC0) | 원본 길이/형식 | 가공 |
|---|---|---|---|
| `rain.mp3` 창밖 빗소리 | OpenGameArt — **Rain (loopable)**, `1_7.mp3`<br>https://opengameart.org/content/rain-loopable | 27초 · 192kbps MP3 (스테레오 가공) | 0.4~27초 구간, 1.4초 꼬리→머리 크로스페이드 루프, 12kHz 위 히스 완화, 25초 · 128kbps |
| `fire.mp3` 장작 모닥불 | OpenGameArt — **Fireplace Sound loop**, `fire.wav`<br>https://opengameart.org/content/fireplace-sound-loop | 29.3초 · 44.1kHz 스테레오 WAV | 저역 웅웅거림 정리(고역통과 170Hz, 250Hz -8dB), 장작 소리 대역(2.2k·5kHz) 보강, RMS 컴프레션, 24초 루프 |
| `sea.mp3` 밤바다 파도 | SpritePilot Free Assets (CC0) — ambient **ocean.mp3**<br>https://spritepilot.com/free-assets/sound-effects/ambient/ocean.mp3 | 13.2초 · 48kHz 모노 | 속도가 다른 두 번째 패스와 이어 붙여 26초로 확장, 스테레오 폭(12ms Haas) 부여, 1.8초 크로스페이드 루프 |
| `forest.mp3` 밤 숲길 | SpritePilot ambient **forest.mp3** (CC0) + OpenGameArt **Crickets Ambient Noise - loopable** (CC0, `crickets-oneloop.mp3`)<br>https://opengameart.org/content/crickets-ambient-noise-loopable | 13.2초 모노 + 23초 스테레오 | 숲 바람·잎 소리에 풀벌레를 -29dB로 아주 은은하게(느린 레벨 흔들림) 섞고 24초 루프, 9kHz 위 완화 |
| `poem.mp3` 밤 시 배경음 | OpenGameArt — **Soft Piano Emotional 1**, `softpianoemotional1_0.ogg`<br>https://opengameart.org/sites/default/files/softpianoemotional1_0.ogg | 218초 · 16kHz | 무음 뒤 잔잔한 62~95초 구간, 44.1kHz 변환, 2초 크로스페이드 루프, 30초 |
| `lullaby.mp3` 자장가 | OpenGameArt — **Goodbye Lullaby - Day 4**, `goodbye_lullaby.wav`<br>https://opengameart.org/content/goodbye-lullaby-day-4 | 36.2초 · 48kHz 스테레오 WAV | 끝 무음 구간 정리, 2초 크로스페이드 루프, 29초 |
| `cry.mp3` 실컷 울어보기 위로 음악 | OpenGameArt — **Relaxing_0.mp3** (Calm Loop)<br>https://opengameart.org/sites/default/files/Relaxing_0.mp3 | 19.4초 · 44.1kHz 스테레오 | 1.5초 크로스페이드 루프, 17.5초 |

공통 가공: 44.1kHz·스테레오·128kbps MP3(iOS Safari 호환), 20~30Hz DC·초저역 제거,
꼬리→머리 등파워 크로스페이드로 **루프 이음매 클릭 없음**(이음매 샘플 점프가 내부 평균 점프 이하임을 수치로 확인),
재생 시작이 뚝 끊기지 않도록 첫 1.1초 페이드인 / 정지 시 0.4초 페이드아웃.

> 원래 계획서에 적힌 SpritePilot의 `rain-roof.mp3`·`campfire.mp3`(13.2초·모노 게임용 루프)는
> 빗소리·장작 소리로는 실제 야외 녹음보다 짧고 얇아(모노·13초 반복), 같은 CC0 안에서
> 27~29초 스테레오 필드 레코딩으로 바꿔 넣었습니다. `night.mp3`(8kHz 이상만 있는 히스 성분)도
> 밤 숲길에 어울리지 않아 `forest.mp3`+풀벌레 조합으로 대체했습니다.
> `ffmpeg`가 이 환경에 없어, 동일한 작업을 Python(soundfile·scipy·lameenc, libmp3lame) 파이프라인으로
> 수행했습니다(`tmp/audio-src/build_audio.py`, `loudness_pass.py`).

## 폰트

| 파일 | 설명 |
|---|---|
| `fonts/NanumPenScript-Regular.woff2` | **나눔손글씨 펜(Nanum Pen Script)** — SIL Open Font License 1.1. Google Fonts 배포본(google/fonts `ofl/nanumpenscript`)을 받아 한글 음절 전체(U+AC00–D7A3)·ASCII·문장부호로 서브셋(448KB)해 앱에 내장했습니다. 밤 시 화면의 '내가 남긴 문구' 손글씨에 사용. |

기존 `fonts/Gaegu-Regular.woff2`, `GowunDodum-Regular.woff2`, `Jua-Regular.woff2` 는 이전 버전에서 쓰던 OFL 폰트입니다.
