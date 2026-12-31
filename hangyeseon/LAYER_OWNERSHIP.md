# LAYER_OWNERSHIP — 《한계선 · 심장이 내리는 밤》 v4.2.1

다음에 ChatGPT(Astra)가 만든 새 버전을 이 폴더 위에 덧씌워도 우리 스토리·성우 층이 지워지지 않게 적어 둔다.
**규칙: ChatGPT 결과 ZIP을 받으면 먼저 이 폴더에 풀고, 아래 「우리 소유」 파일이 그대로인지 확인한다.**

## 파일 소유권

| 구분 | 파일 | 덧씌우기 시 |
|---|---|---|
| **ChatGPT(아트·전투) 소유** | `art.js`, `combat.js`, `survival.js`, `dawn.js`, `world.js`, `runes.js`, `sound.js`, `assets/art/*.webp`(v4.7.0 `ink-combat-vfx.webp`·`.json` 포함), `favicon-32.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `assets/mix/*` | 새 버전으로 **덮어써도 됨** |
| **우리 소유 — 스토리·성우 (지우지 말 것)** | `story.js`, `voice.js`, `assets/voice/*.mp3`(19개), `LAYER_OWNERSHIP.md`, `README.md` | **유지**. 새 버전 ZIP에 같은 이름이 있으면 ChatGPT 것이 아니라 우리 것인지 확인 |
| **공유 — 연결 계약** | `index.html`, `juice.js`(v4.7.0 도파민·온보딩·성장체감·저스트 대시) | ChatGPT가 새 `index.html`을 주면 ① `?v=` 캐시 문자열을 새 버전으로 맞추고 ② 아래 스크립트 순서를 복원 |
| **공유 — UI/테마 (이번 패치에서 수정 안 함)** | `interface.js`, `main.js`, `meta.js`, `meta.css`, `story.css`, `theme-a.css`, `style.css`, `touch.css`, `survival.css`, `camp.js`, `motion.js`, `grimoire.js`, `vortex.js`, `night.js`, `manifest.webmanifest`, `.nojekyll` | ChatGPT가 갱신해도 무방. 우리 패치는 `story.js`가 런타임에 덮어쓴다 |

## `index.html` 스크립트 순서 (연결 계약)

`world.js` → `night.js` → `runes.js` → `sound.js` → `voice.js` → `combat.js` → `art.js` → `interface.js` → `camp.js` → `motion.js` → `survival.js` → `grimoire.js` → `meta.js` → `vortex.js` → `dawn.js` → **`story.js`** → `synergy.js` → `rail.js` → **`juice.js`** → `main.js`
(`voice.js`는 `sound.js` 뒤, `story.js`는 `interface.js`·`world.js` 뒤·`main.js` 앞이어야 한다.)

## `story.js`가 런타임에 덮어쓰는 것 (UI 파일 수정 없이)

| 대상 | 방법 |
|---|---|
| 4인 이름·직업·소개 | `STORY_CAST` → 로드 직후 `heroes[i].name/job/title/wish/lore` 덮어쓰기 (`world.js` 불변) |
| 프롤로그·엔딩·리본·수문장 대사 | `STORY_PROLOGUE[0..3]`, `STORY_ENDINGS[0..3]`, `STORY_ENTRY`, `STORY_BOSS` |
| 던전 지도 선민 칩 아래 숙원 한 줄 | `storyMapHtml()`의 `.mapHeroWish` |
| 표시 버전 `4.2.1` | `title()` 래핑으로 `.version` 문구, `window.HangyeseonV4.version` |

## 저장 키 (형식 불변 — 100% 호환)

| 키 | 내용 | 소유 |
|---|---|---|
| `border.rain.survival.3.0` ~ `.3.3` | 캐릭터·진행 저장 | 공용(게임) |
| `border.rain.hero.1.0` ~ `.1.3` | 레거시 캐릭터 저장 | 공용(게임) |
| `hangyeseon_meta_v1` | 성소(업적·도감·영구 제단) | 공용(게임) |
| `hangyeseon_story_v1` | 스토리 진행(프롤로그·구역·수문장·엔딩·퀘스트) | **우리 소유** (키·필드 추가 금지, `v:1`) |
| `hangyeseon_roster_v4` | v4 로스터 | 공용(게임) |
| `hangyeseon_voice_v1` | 성우 켜짐/꺼짐 | **우리 소유** (`{on:boolean}`) |
| `border.rain.options.1` | 음악·효과 설정 | 공용(게임) |

## 덧씌우기 체크리스트

1. ChatGPT ZIP을 `hangyeseon/`에 먼저 푼다.
2. `story.js`, `voice.js`, `assets/voice/*.mp3`(19개)가 우리 상태인지 확인한다(덮였으면 이 층에서 되돌린다).
3. `index.html`의 스크립트 순서와 `?v=` 캐시 문자열을 새 버전 번호로 맞춘다(모든 링크·스크립트에 동일하게).
4. `voice.js`의 `VOICE_Q`도 새 버전 문자열로 함께 올린다(음성 캐시 무효화).
5. `story.js`의 `STORY_CAST` 덮어쓰기는 `world.js`가 바뀌어도 이름·직업·소개를 다시 적용한다. `world.js`가 새 종족/직업 구조로 바뀌면 `STORY_CAST`만 맞추면 된다.
6. 라이브에서 프롤로그(들불)·던전 지도 4인·엔딩(4인)과 콘솔 오류 0을 확인한다.
