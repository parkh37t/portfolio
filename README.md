# Jaeha Park — Portfolio

Digital Business & Delivery Leader. Personal portfolio site.

**https://parkh37t.github.io/portfolio/**

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | 메인 포트폴리오 (PC / Tablet / Mobile 반응형) |
| `ax.html` | AX 레퍼런스 허브 — AI 에이전트로 만든 결과물 10건 |
| `ax-pl.html` | AX 레퍼런스 01 — 본부 손익 및 프로젝트 관리 화면·프로세스 |
| `archive.html` | 프로젝트 아카이브 40건 (2000–2027) |
| `resume.html` | A4 인쇄용 이력서 (브라우저에서 인쇄 → PDF 저장, 2페이지) |
| `assets/site.css` | 이력서를 뺀 모든 페이지의 공용 스타일과 색 토큰 (Figma 시안 기준) |
| `assets/site.js` | 공용 동작 — 스크롤하면 나타나는 '맨 위로' 버튼 |
| `assets/` | 폰트 · 이미지 · 스크립트. 페이지들이 같은 파일을 공유한다 |
| `.nojekyll` | Pages가 Jekyll을 거치지 않고 트리를 그대로 서빙하게 한다 |

## Editing

HTML 파일이 소스 그 자체다. 빌드 단계도, 별도 원본도 없다 — 파일을 고치고
커밋해서 `main`에 푸시하면 GitHub Pages가 1~2분 안에 재배포한다.

`index.html` · `ax.html` · `ax-pl.html` · `archive.html`은 Figma 리디자인 시안
(`8YEkjKO8ZmNOWwRcGXxyUt`, "[NEW] 리디자인 — 현 사이트 개선안")을 옮긴
평범한 HTML이고, 모양은 전부 `assets/site.css`에 있다:

- **색** — `site.css` 맨 위의 토큰 7개 (`--ink` `--muted` `--surface` `--accent`
  `--line` `--paper` `--tint`). 라이트 값 다음에 다크 값이 있다
- **본문 · 제목** — 마크업에 그대로 들어 있다
- **고객사명** — 브랜드 첫 글자만 남기고 `○`로 가린다 (기○은행, 와○○, K○).
  예전 직장(대림 · 아이온 · 인디게이트 · 지지피)은 메인 경력란처럼 그대로 둔다
- **아카이브 항목** — `archive.html`의 표에서 한 줄(`<tr>`)이 한 프로젝트다
- **`<title>` · description · OG 태그** — 각 파일 `<head>` 상단

`resume.html`만 예전 익스포트 구조 그대로다. 인라인 스타일과 `{{ ... }}`
바인딩 같은 속성을 `assets/`의 런타임 스크립트가 처리하고, 고객사명도 가리지
않은 원본이다.

### 다크 · 라이트 모드

이력서를 뺀 모든 페이지가 다크/라이트 테마를 따른다. 처음엔 방문자의 OS
설정을 따르고, 메인 상단이나 아카이브 상단의 토글로 한 번 고르면 그 선택을 모든
페이지에서 기억한다. 색은 `#1b44fe` 같은 값을 직접 쓰지 않고 `var(--accent)` 같은
토큰으로 쓴다 — 직접 쓰면 한쪽 테마에서 글자가 배경에 묻힌다. 규칙과 이유는
`CLAUDE.md`의 Themes 절에 있다. `npm run check`가 두 테마를 모두 열어 어긋난
곳을 잡아낸다.

### 확인하기

푸시 전에 `npm run check`를 돌린다. GitHub Pages와 같은 `/portfolio/` 경로로
사이트를 띄워 모든 페이지를 실제 브라우저에서(테마가 있는 페이지는 다크·라이트
둘 다) 열고, 깨진 참조 · 스크립트 에러 · 로드 실패한 이미지 · 누락된 웹폰트 ·
빠진 head 태그 · 죽은 링크 · 테마 깨짐 · 모바일 가로 넘침 · '맨 위로' 버튼 고장 ·
페이지 용량 초과를
잡아낸다. 스크린샷은 `.check/`에 남으므로 디자인
변경은 그걸 열어 눈으로 확인하면 된다.

```sh
npm install       # 최초 1회 (검증용 playwright)
npm run check     # 푸시 전 검증
npm run serve     # http://localhost:8000 에서 직접 보기
```

`file://`로 열면 이력서의 런타임 스크립트가 동작하지 않으니 서버로 띄운다.
사이트 자체에는 빌드도 의존성도 없다 — `package.json`은 검증 도구 전용이다.

### 이미지를 바꿀 때

`assets/`에 넣고 HTML에서 참조하면 된다. 파일명 해시는 규칙이 아니라 과거
빌드의 흔적이니 `portrait-800.webp` 같은 평범한 이름을 쓴다. 사진은 실제
표시 크기의 2배 정도로 줄이고 WebP로 저장한다 — 원본 그대로 넣으면 페이지가
다시 무거워진다. 더 이상 쓰지 않는 파일은 지운다(`npm run check`가 아무도
참조하지 않는 파일을 잡아낸다). 화면 캡처 속 금액·인원은 `●`로 가린다.

## History

이 사이트는 Claude Design 익스포트에서 출발했다. 익스포트는 폰트 · 이미지 ·
스크립트를 전부 base64로 HTML 안에 넣고 실행 시점에 풀어내는 자가압축
형식이라, `index.html` 하나가 11.9MB였고 같은 한글 폰트 서브셋 100여 개가 세
페이지에 각각 실려 캐시가 전혀 되지 않았다. 지금 구조는 그 익스포트를 풀어
에셋을 파일로 분리하고 페이지 간에 공유하도록 바꾼 결과다.

| | 익스포트 | 현재 |
| --- | --- | --- |
| `index.html` | 11.9 MB | 67 KB |
| `archive.html` | 4.3 MB | 38 KB |
| `resume.html` | 4.3 MB | 24 KB |
| 첫 로딩 (index, 캐시 없음) | ~12 MB | ~138 KB |

폰트는 `unicode-range`가 선언돼 있어 방문자가 실제로 쓰는 서브셋만 내려받고,
`assets/noto-sans-kr.css`(메인 · AX · 아카이브)와 `assets/pretendard.css`(이력서)로
분리돼 페이지끼리 한 번 받은 것을 재사용한다.

Claude Design 원본(`*.dc.html`)과 이를 정적 HTML로 변환하던 빌드 스크립트는 더
쓰지 않기로 해서 제거했다. 필요하면 히스토리에서 꺼낼 수 있다:

```sh
git show 3994768:index.html > old-index.html # Figma 개편 직전의 메인 페이지
git show 79bd489 --stat                      # 최초 익스포트 임포트
git show 79bd489:'src/Park Jaeha Portfolio.dc.html' > portfolio.dc.html
git show 32c04cf:tools/unbundle.mjs > unbundle.mjs   # 변환 스크립트
```

`79bd489`의 번들 HTML 안에는 히어로 사진 3600×2400, 포트레이트 1463×1955
원본이 base64로 그대로 들어 있다 — 다른 크기로 다시 만들어야 할 때 쓴다.
