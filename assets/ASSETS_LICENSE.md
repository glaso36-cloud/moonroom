# 달빛방 사운드 · 폰트 출처 (CC0 / OFL)

`assets/audio/*.mp3` 는 모두 **CC0 1.0 (퍼블릭 도메인 헌정)** 또는 그에 준하는 무저작권 소재를
가공한 파일입니다. 상업적 사용·수정·재배포에 제약이 없고 출처 표기도 필요하지 않습니다.
(아래에 남긴 출처는 나중에 확인할 수 있도록 기록용으로 적어 둔 것입니다.)

## 오디오

| 파일 | 원본 (CC0) | 원본 길이/형식 | 가공 |
|---|---|---|---|
| `rain.mp3` 창밖 빗소리 | Pixabay — **Rain ambience** by OxidVideos (`319235`)<br>https://pixabay.com/sound-effects/nature-rain-ambience-319235/ | 92.8초 · 48kHz 스테레오 | 0~45초 구간, 44.1kHz 변환, RMS 0.12 정규화 + 소프트 리미터(피크 0.89), 2초 꼬리→머리 등파워 크로스페이드 루프, 43초 · 128kbps |
| `fire.mp3` 장작 모닥불 | OpenGameArt — **Fireplace Sound loop**, `fire.wav`<br>https://opengameart.org/content/fireplace-sound-loop | 29.3초 · 44.1kHz 스테레오 WAV | 저역 웅웅거림 정리(고역통과 170Hz, 250Hz -8dB), 장작 소리 대역(2.2k·5kHz) 보강, RMS 컴프레션, 24초 루프 |
| `sea.mp3` 밤바다 파도 | Pixabay — **Gentle Ocean Shore Waves** by DRAGON-STUDIO (`499665`)<br>https://pixabay.com/sound-effects/nature-gentle-ocean-shore-waves-499665/ | 61.5초 · 48kHz 스테레오 | 0~40초 구간, 44.1kHz 변환, RMS 0.125 정규화 + 소프트 리미터(피크 0.89), 2초 꼬리→머리 등파워 크로스페이드 루프, 38초 · 128kbps |
| `forest.mp3` 밤 숲길 | SpritePilot ambient **forest.mp3** (CC0) + OpenGameArt **Crickets Ambient Noise - loopable** (CC0, `crickets-oneloop.mp3`)<br>https://opengameart.org/content/crickets-ambient-noise-loopable | 13.2초 모노 + 23초 스테레오 | 숲 바람·잎 소리에 풀벌레를 -29dB로 아주 은은하게(느린 레벨 흔들림) 섞고 24초 루프, 9kHz 위 완화 |
| `poem.mp3` 밤 시 배경음 | Pixabay — **Calm Ambient Piano** by Clavier-Music (`264620`)<br>https://pixabay.com/music/ambient-calm-ambient-piano-264620/ | 253.8초 · 48kHz 스테레오 · 256kbps | 10~110초 구간, 44.1kHz 변환, RMS 0.10 정규화, 2초 꼬리→머리 등파워 크로스페이드 루프, 98초 · 128kbps |
| `lullaby.mp3` 자장가 | Pixabay — **Dreamland Whispers** by OctoSound (`185550`)<br>https://pixabay.com/music/ambient-dreamland-whispers-185550/ | 67.8초 · 48kHz 스테레오 | 44.1kHz 변환, RMS 0.085 정규화, 2초 꼬리→머리 등파워 크로스페이드 루프, 66초 · 128kbps |
| `cry.mp3` 실컷 울어보기 위로 음악 | OpenGameArt — **Relaxing_0.mp3** (Calm Loop)<br>https://opengameart.org/sites/default/files/Relaxing_0.mp3 | 19.4초 · 44.1kHz 스테레오 | 1.5초 크로스페이드 루프, 17.5초 |

공통 가공: 44.1kHz·스테레오·128kbps MP3(iOS Safari 호환) (밤 시 98초 · 자장가 66초 · 빗소리 43초 · 파도 38초, 나머지 17~26초), 20~30Hz DC·초저역 제거,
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
