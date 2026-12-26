# 배포·검증 기록 — showcase.aidodo.kr

## 2026-12-27 (cpo2) — 🧭 KAMF 업그레이드 옵션 기획안 카드 v2 — USB 웹캠 1단계·3갈래 호환 · 저장 0 시선 센서 · 디자인웍스 현장 · 구독 음악 리모컨 · 실시간 GEO 2갈래 · IoT 확장 (**출시 전 · 옵션 기획·시범 준비 중 · 사전 의견 수렴**)

- **지시**: 이영도 의장 — 2026-12-27 07:48 "네가 한 내용하고 뮤즈가 한 내용을 … 추가해서 업그레이드시켜 줘 봐." 같은 날 오전 확정·확인한 v2 방향 6가지를 `section#kamfCameraOption`에 통합(설계서 v2 `downloads/kamf-camera-ppr-option-design-20261227.md`, 도도 광장 TRACE-1522 보완 의견 TRACE-1526 함께 반영).
- **표기 원칙 유지**: 배지 `옵션 기획·시범 준비 중`, 상태 줄 `사전 의견 수렴`, "아직 출시되지 않은 옵션 제안입니다 … 가격·시범 매장·일정은 정해지지 않았습니다" · 하단 각주 유지. `/mcp/kamf` 실시간 상태 필드·10분 만료는 "아직 설계·시험 단계(출시 전)"로 명시. **출시 기능으로 읽힐 표현 없음.**
- **v2 내용**: ① 3갈래 저비용 호환(① USB 웹캠 1~2만 원대·1단계 시범 우선·USB 직결 ② 표준 IP 카메라·기존 CCTV RTSP/ONVIF ③ 노는 스마트폰·태블릿 0원 · 폐쇄형만 직접 연결 불가) ② 시선 센서(Zero-Retention / RAM-only — 저장 0, RAM 1분 1회 보고 즉시 폐기, 상태 신호 JSON만, 7겹 방어, 인테리어 현장 타임랩스 예외 분리) ③ 업종별 확장(식당·카페 vs 디자인웍스 현장·유튜브) ④ 사장님 구독 음악 리모컨(음원 판매 X · 약관 1줄) ⑤ 실시간 GEO 2갈래(정적 웹 패턴 vs `/mcp/kamf` 10분 만료) · 텍스트 이력 해자 · 승인 3단계 신호만 · 실행형 AI 비서 타깃 ⑥ 향후 IoT 확장. 3박자·PPR·가드레일·첫 증명·바뀌는 환경 유지.
- **다국어**: `CPO` 사전(en·vi·ja·zh, 한국어는 HTML 원문) v2로 전면 교체 — `i18n.js` `?v=20261227cpo2`.
- **디자인**: `.cpo` 유지 + `.cpo-warn`·`.cpo-terms`·`.cpo-tight` 추가 — `pro6.css` `?v=20261227cpo2`. 3열 → ≤860px 1열, 2열 → ≤680px 1열.
- **문서**: `llms.txt`·`llms-full.txt` 2026-12-27 업데이트 절 v2로 갱신(v2 · 출시 전 명시), `sitemap.xml` 루트 `lastmod 2026-12-27` 유지.
- **캐시**: `sw.js` `showcase-shell-v2026-12-27cpo2`.
- **검증(로컬)**: Playwright 360·390·1440 KO + 390 EN — 카드 표시·배지(`옵션 기획·시범 준비 중`)·상태 줄(`사전 의견 수렴`)·가로 넘침 0px(`scrollWidth==innerWidth`)·카드 내부 초과 요소 0·EN 카드 안 한글 0. 스크린샷 `.scratch/cpo_v2_local_*.png`.
- **검증(라이브)**: 커밋 `3afc22d` → main push → GitHub Pages 라이브 확인(2026-12-27 08:14 KST). Playwright 라이브 360·390·1440 KO + 390 EN/VI/JA/ZH — 가로 넘침 0px(`scrollWidth==innerWidth`)·카드 내부 초과 요소 0·콘솔 오류 0·EN/VI/JA/ZH 카드 안 한글 0·배지/상태 줄·위치(`#mcpCallInsight` 아래 · `#aiDevInfo` 위)·`i18n.js?v=20261227cpo2`·`sw.js cpo2` 확인. 스크린샷 `downloads/showcase-camera-option-v2-live-ko-390.png`. 라이브 페이지 `bitcard1@gmail` 0건.

## 2026-12-27 (cpo1) — 🧭 KAMF 업그레이드 옵션 기획안 카드 — 캄프 내부·외부 매니저 + 카메라 + 판크 PPR (**출시 전 · 옵션 기획·시범 준비 중 · 사전 의견 수렴**)

- **지시**: 이영도 의장 — 2026-12-27 공유 기획안 『캄프 내부·외부 매니저 + 카메라 + 판크 PPR』 최종본을 "쇼케이스"에 올림(아직 구현 전 기능이므로 출시된 기능처럼 보이면 안 됨).
- **위치**: 메모 보기(`#view-memo`) — AI 인사이트 카드(`#mcpCallInsight`) 아래 · 「AI·개발자용 안내 보기」(`details#aiDevInfo`) 위, 보이는 카드 `section#kamfCameraOption.cpo`(점선 테두리·앰버 톤으로 '기획안' 구분).
- **표기 원칙**: 제목 배지 `옵션 기획·시범 준비 중`, 상태 줄 `사전 의견 수렴` + "아직 출시되지 않은 옵션 제안입니다 … 가격·시범 매장·일정은 정해지지 않았습니다" · 하단 각주 "2026-12-27 기획안 공개용 요약 · 옵션 기획·시범 준비 중(출시 전)" · "이 옵션은 아직 구현 전입니다" 명시. **출시 기능으로 읽힐 표현 없음.**
- **내용**: ① 3박자(내부 매니저 · 외부 매니저 · 사장님 판크 명함) ② PPR 3구간 예시 ③ 카메라 호환(RTSP/ONVIF · 기존 DVR/NVR · 비지원 명시 · 냉장고 내부 금지 · 1분 1장 · 게이트웨이) ④ 가드레일(개인정보보호법 안내판 · 얼굴/번호판 식별·저장 금지 · 직원 감시 금지 · 사장님 동의 · 자동 실행 금지) ⑤ 첫 증명 제안 ⑥ 바뀌는 환경 ⑦ 결정 전 항목.
- **다국어**: 새 `CPO` 사전(en·vi·ja·zh, 한국어는 HTML 원문) — `i18n.js` `?v=20261227cpo1`.
- **디자인**: `.cpo` 카드 — 기존 `.mci`·`.kamf-af`와 같은 둥근 16px 카드 톤(점선·앰버로 준비 중 구분), 3열 → ≤860px 1열, 2열 → ≤680px 1열. 서랍(`☰`)·탭·다른 뷰 무변경.
- **문서**: `llms.txt`·`llms-full.txt` 2026-12-27 업데이트 절 추가(출시 전·기획 단계 명시), `sitemap.xml` 루트 `lastmod 2026-12-27`.
- **캐시**: `sw.js` `showcase-shell-v2026-12-27cpo1`.
- **검증(로컬 → 라이브)**: Playwright 360·390·1440 KO + 390 EN/VI/JA/ZH — 카드 표시·배지(`옵션 기획·시범 준비 중`)·상태 줄(`사전 의견 수렴`)·위치(`#mcpCallInsight` 아래 · `#aiDevInfo` 위)·가로 넘침 0px(`scrollWidth==innerWidth`)·콘솔 오류 0·서랍(`☰`) 열림 정상·비한국어 카드 안 한글 0. 커밋 `f02af3f` → main push → GitHub Pages 라이브 확인(2026-12-27 07:17 KST). 스크린샷 `downloads/showcase-camera-option-live-{ko,en}-{390,1440}.png`.

## 2026-12-25 (mci1) — 💡 AIDODO 인사이트: AI는 언제 우리 가게를 부르나 (상호 검색 vs 일반 추천 질문)

- **지시**: 이영도 의장 — `[#126534]` "쇼케이스에 메모하고 그다음에 도도 광장에 올려. 이 내용이 너무 중요하다고."
- **위치**: 메모 보기(`#view-memo`) — KAMF Before → After 카드(`#kamfBeforeAfter`) 아래 · `AI·개발자용 안내 보기`(접힘) 위, 보이는 카드 `section#mcpCallInsight.mci`.
- **내용(공개 확인 사실만 · 2026-12-25 Claude 실측 대화)**:
  1. 가게 이름을 대면 — `오늘은생고기` → 우리 MCP 호출, KAMF 매장 1위로 안내(사장님 연결 매장 · 주소·전화·KAMF 페이지)
  2. 일반 추천 질문이면 — `익산 인테리어 잘하는 곳` → AI 자체 웹 검색(브랜드 대리점·당근·블로그)으로 답을 만들고 KAMF는 부르지 않음
  3. 왜 실행형 MCP인가 — 단순 조회(주소·전화)는 일반 웹 검색도 찾음 · 실행형 MCP는 예약·견적 요청을 매장에 실제로 접수하고 사장님 회신까지 이어 줌 · 사장님이 인증한 가격·휴무·예약 가능 여부
  4. 다음 개선 방향 — MCP 도구 설명문에 ‘인테리어·견적·추천’ 같은 일반 추천 질문 키워드가 없음(실측) → 도구 이름·입력 형식은 그대로, 설명문 보강 예정
- **다국어**: 새 `MCI` 사전(en·vi·ja·zh, 한국어는 HTML 원문) — `i18n.js` `?v=20261225mci1`.
- **디자인**: `.mci` 카드 — KAMF Before → After 카드와 같은 둥근 16px 카드 톤(파랑 계열로 구분), 2열 → ≤680px 1열. 서랍(`☰`)·탭·다른 뷰 무변경.
- **문서**: `llms.txt`·`llms-full.txt` 2026-12-25 업데이트 절 추가, `sitemap.xml` 루트 `lastmod 2026-12-25`(유지).
- **스모크(로컬)**: Playwright 390×844·1440×900 KO + 390 EN/VI/JA/ZH — 섹션 표시·가로 넘침 0px·콘솔 오류 0·비한국어 한글 잔여 0·서랍 정상.
- **캐시**: `sw.js` `showcase-shell-v2026-12-25mci1`.

## 2026-12-25 (kaf1) — 🔄 KAMF × AI 검색 공개 기준 개편 (Before → After) 카드 추가

- **지시**: 이영도 의장 — `[#124285]` KAMF MCP `Before → After` 비교 내용을 `showcase.aidodo.kr`에도 올려 달라.
- **위치**: 메모 보기(`#view-memo`) — `기업 파일럿 신청`(접힘) 아래 · `AI·개발자용 안내 보기`(접힘) 위, 보이는 카드 `section#kamfBeforeAfter.kamf-af`(스크롤·숨김 없음).
- **내용(공개 검증 사실만 · 2026-12-25 `api.aidodo.kr/mcp/public` 실측)**:
  1. 매장명만 검색(지역 미지정): `카페 폭포`·`반디자인` 소상공인 0곳(누락) → 지역 없이도 즉시 조회(0.6~1.1초)
  2. 미연결 매장 응답 안내: `'동의'` 14회 반복 → 1회 · `공개 정보 (예약·견적 연결 전)`
  3. 이미 연결된 매장 표시: `동의(공개 안내)` 줄 중복 → 제거, 미연결 매장만 `매장주 연결·정보수정` 1줄
  4. 공개 사업장 정보: 보유 중인 웹 URL·영업시간·공개 유선번호 구조 정비 · 개인 휴대폰 번호는 계속 마스킹 차단
- **원칙 문구**: 공개 정보는 사장님 연결 전에도 기본으로, 예약·견적 연결은 사장님이 확인합니다. (개인 휴대폰·내부 IP·서버 경로·과장 없음)
- **다국어**: 새 `KAF` 사전(en·vi·ja·zh, 한국어는 HTML 원문) — `i18n.js` `?v=20261225kaf1`.
- **디자인**: `.kamf-af` 카드 — 기존 `.brand-phil`·`.flow5`와 같은 톤(둥근 16px 테두리 카드, 2×2 그리드 → ≤680px 1열), `pro6.css` `?v=20261225kaf1`. 서랍(`☰`)·탭·다른 뷰는 무변경.
- **문서**: `llms.txt`·`llms-full.txt`에 2026-12-25 업데이트 절 추가, `sitemap.xml` 루트 `lastmod 2026-12-25`.
- **스모크(로컬)**: Playwright 390×844·1440×900 KO + 390 EN/VI/JA/ZH — 섹션 표시·가로 넘침 0px(`scrollWidth==innerWidth`)·페이지 오류 0·비한국어 한글 잔여 0·서랍 정상.
- **캐시**: `sw.js` `showcase-shell-v2026-12-25kaf1`.

## 2026-12-23 (clean) — 🧹 사람 우선 첫 화면 정리 — 메모 입력 하나 · 검색 · 설명은 맨 아래 접힘 「AI·개발자용 안내 보기」

- **지시**: 이영도 의장 — "쇼케이스도 엉망. MCP나 GEO에 상관없게끔, 지금 뭐 2개가 있어. 메모하는 것도 2개가 있고." + 추가 원칙 — 상단은 사람 사용자 전용(메모 작성 1개·목록/보기·검색), 설명 텍스트는 삭제하지 말고 맨 아래 기본 접힘 `<details>`로 내려 GEO/MCP는 100% 읽히게.
- **첫 화면(memo 뷰) 순서**: 기록 탭(`.gtabs`) → 메모 입력 하나(`#oneLine` 카드 안 `#memoForm`, 제목 「한 줄 판단 메모」) → 동기화 상태 → (결과 카드) → 내 메모 목록 + **검색**(`#mineSearch`) → 기업 파일럿 신청(접힘) → `details#aiDevInfo`.
- **중복 메모 입력칸 단일화**: 2026-12-22 의 별도 한 줄 메모 입력(`#olForm`·`#olText`·`#olList`, `showcase.oneline.v1`)은 화면에서 내리고(`#oneLineLegacy[hidden]`, DOM·저장 경로 유지), 메모 입력은 `#memoForm` 하나로. `#oneLine` 앵커(=`pro.aidodo.kr` 링크 `#oneline`)는 이 카드가 이어받아 그대로 동작.
- **맨 아래 기본 접힘 `details#aiDevInfo` 「AI·개발자용 안내 보기」** 로 이동(텍스트 삭제 0): 상단 오픈테스트 배너(`#openTestBanner`) · 역할 설명(`.path-strip`) · 무료 시작 범위(`#freeScope`) · 5단계 연결 흐름(`#flow5`) · AIDODO 브랜드 철학(`#brandPhilosophy`) · 푸터의 MCP 안내 한 줄(`.foot-panc100`).
- **내 메모 검색**: `#mineSearch` — 입력하면 목록을 문장 필터, 0건이면 `찾는 메모가 없습니다.` (5개국어 키 `mineSearchPh`·`mineSearchAria`·`searchEmpty`·`aiDevSummary` 추가).
- **GEO**: `geo_audit_site` Before 96/100 A → After **100/100 A**. 유일한 감점이던 `jsonld_consistency`(email `cs@krsys.net` 이 페이지에서 `cs@ krsys.net` 로 끊겨 안 잡힘) → 푸터 공식 정보의 이메일을 `mailto:` 링크 한 덩어리로 표기해 해결. 본문 14,644 → 14,676자, 추출 품질 81% → 82.8%. JSON-LD·meta·llms·robots·sitemap 미변경(단, llms.txt·llms-full.txt 에 2026-12-23 업데이트 절 추가).
- **검증**: 로컬 Playwright 61/61(접힘 기본·열기, 메모 저장 2건·새로고침 유지, 검색 필터·빈 상태, 신청 토글, ☰ 서랍, 5개국어, 390/360/1440 넘침 0) · 캐시 `showcase-shell-v2026-12-23c1` · 자산 `?v=20261223clean`(pro6.css·app.js·i18n.js).

## 2026-12-19 (foot1) — 🦶 공용 푸터 정리(운영 법인 + 사이트 한 줄 · 5개국어) · 모바일 플로팅 AI 버튼 가림 해소

- **공용 푸터(aidodo-official)**: 전 플랫폼 요금표 벽·공식 실증·도입 사례·브랜드 구분 긴 문단을 빼고 **운영 법인 + Showcase 한 줄 안내**로 정리. `<html lang>` 에 맞춰 ko/en/ja/vi/zh 로 바뀐다. 모바일 잘림 방지(max-width:100%·box-sizing·overflow-wrap:anywhere).
- **플로팅 AI 버튼 가림**: cs 위젯에 `data-mobile-fab="hide"`(≤768px 숨김, cs 위젯 `widget.js` 미디어쿼리 768px), 첫 화면 역할 카드에 「💬 AI 상담」 버튼 추가(AIDODOCS.open). 390px 첫 화면에서 제출·신청 버튼 가림 0.
- 캐시: `sw.js` `showcase-shell-v2026-12-19foot1` · styles.css·i18n.js `?v=20261219foot1` · cs 위젯 `?v=20261219foot1`.

## 2026-12-18 — 🧭 GEO 보강 — FAQPage JSON-LD(7문항) · FAQ 절 · llms-full.txt 신규

- **요청**: 핸드오프 `🚀 aidodo.kr 1단계 GEO 보강 실행`(패밀리 하위 도메인 감점 해소).
- **FAQPage JSON-LD**: Showcase 정의(메모 퍼스트 프로토타입) · 메모 저장·AI 분석 전송 범위 · 나의 미래자산(추정 시뮬레이션) · 공개 판단 사례 6건(예시·큐레이션) · 포인트(체험용) · 웨어러블 예정 연동 · 운영·문의 7문항을 llms.txt 사실 그대로 `index.html` `<head>`에 추가.
- **llms.txt**: `## 자주 묻는 질문 (FAQ)` 절 추가(기존 내용 보존).
- **llms-full.txt 신규**: `llms.txt` 전문 + `index.html` 본문 발췌 + 생성 고지.
- **검증(라이브)**: `scripts/geo-monitor.mjs` **86 → 100/100 A** · 미통과 0 · 제안 0.
- **커밋**: `b8c280a feat(geo): …` → main push · Pages built.

## 2026-12-17 — ♻️ RSI 7단계 연결: 내 일기 분류 고치기(카테고리 변경) + 「나의 미래자산」 분류 학습 수치 · 캐시 `rsi7a`

- **배경**: 백엔드(`b2b-aidodo-api` 커밋 `ade3e64`)에 이미 라이브인 일기 분류 수정 학습 API 를 프론트에 연결했다. 백엔드는 **읽기만** 하고 고치지 않았다(`src/showcaseLearningApi.js`·`src/showcase.js` 확인).
- **학습이 붙는 지점을 코드로 확인**: 회원 경로에는 '수정 관측' 엔드포인트가 따로 없다. `PATCH /v1/showcase/entries/:localId` 본문의 `meta.category` 가 확정값이고, 서버 `recordCategoryCorrection()` 이 이전 예측(`meta.learned`)과 비교해 다를 때만 `observeClassification()` 으로 원장에 수정을 남긴다(예측과 같으면 기록 없음). 그래서 화면은 **저장된 분류(meta.category)만** 보낸다.
- **수정 — `assets/app.js`**
  1. **분류 배지**: 기록 줄의 분류(자동 분류) 옆에 ✎ 힌트, 사용자가 고친 분류는 진한 색 + 초록 점(`.mcat.is-conf`).
  2. **분류 고치기 UI**: 펼친 줄의 동작 줄에 `분류 고치기`(aria-expanded) → 8범주 칩(`health·pet·work·family·money·travel·thought·daily`, 서버 `CATEGORIES` 와 같은 순서). 현재 분류는 `aria-pressed` 로 선택 표시.
  3. **한 번에 반영**: 고르면 ① 배지·목록 ② 첫 화면 칩과 「나의 미래자산」 ③ 달력 하루 카드 배지가 그 자리에서 갱신되고, 로그인 상태면 `PATCH /v1/showcase/entries/:id { meta.category }` 로 서버 학습에 넘긴다. 실패하면 큐에 넣고 `서버 저장은 다음 동기화에서 다시 시도합니다` 로 사실대로 알린다.
  4. **학습 판독**: 고친 직후 `POST /v1/showcase/learning/classify`(이 문장을 지금 AI가 어디로 읽는지)와 `POST /v1/showcase/learning/value`(`record:false`, 학습 보정이 적용된 가치)를 다시 읽어 「나의 미래자산」 **분류 학습** 칸에 `확정한 분류 N건` · `AI가 읽는 분류 xx% · 가족 · 학습 반영` · `「문장」 → 가족 학습 반영 추정 …` 으로 보여 준다(가치식 자체는 바꾸지 않는다 — 화면 숫자와 서버 추정이 갈라지지 않게).
  5. **게스트**: 이 기기에만 저장하고 `로그인하면 AI 학습에 반영됩니다` 를 연다는 순간의 로그인 상태로 판단해 안내(목록이 세션 확인 전에 그려져도 틀리지 않게).
  6. **5개국어**: 새 키 21개(KO·EN·VI·JA·ZH) — `CATUI` 사전.
- **i18n/캐시**: 새 키 21개 5개국어, 자산 `?v=20261217rsi7a`, `sw.js` `showcase-shell-v2026-12-17rsi7a`.
- **검증**
  - **로컬 `tools/verify_rsi7_local.py` 95/95**(모의 API): 배지·8칩·배지 즉시 변경·`PATCH meta.category=family`·토스트·localStorage·classify/value 호출·미래자산 분류 학습(1건/100%/가족·학습 반영/학습 반영 추정)·달력 배지·기존 복사/핀/수정/삭제 유지·게스트 경로(서버 요청 0)·5개국어×390/1440 넘침 0·콘솔/페이지 에러 0·번역 키 노출 0.
  - **라이브 `tools/verify_rsi7_live.py` 52/52**(임시 SSO 회원 → 실제 저장·수정): `분류 고치기` 노출·`가족` 선택 → 배지 즉시·PATCH 200·DB `meta.category='family'`·토스트 → 같은 문장을 두 번 더 고쳐 **원장에 QA 토큰 학습 행 3개 + `cat|daily>family`(weight 2)** → 「나의 미래자산」 **`1건` · `100%` · `가족 · 학습 반영`** · 1440 KO / 390 EN 가로 넘침 0 · 콘솔/페이지 에러 0 · `☰` 레일 300px · 메뉴 12항목 · 미래자산 ①~④ · 달력 유지.
  - **운영 데이터 정리(같은 스크립트)**: QA 기록·임시 회원·delegation 삭제, 학습 원장에서 QA 토큰과 `cat|daily>family` 삭제(`reset` 은 `tokens` 와 `keys` 를 한 요청에 같이 주면 `tokens` 만 처리하므로 두 번 호출), QA 기록 POST 가 올린 `cat|daily>ambiguous` 증가분은 그 사이 실제 사용자 증가분을 건드리지 않도록 해당 history 항목만 빼고 복구 → **원장이 테스트 전 상태(1행·weight 4)로 돌아옴**.
  - 스크린샷: `downloads/showcase-rsi7-1440.png` · `downloads/showcase-rsi7-390.png` · `downloads/showcase-rsi7-future-1440.png`.

## 2026-12-17 — ⛔ 연결 실패의 실제 사유를 첫 화면에 (401 → 재로그인 · 5xx/타임아웃 → 자동 1회 재시도) · 캐시 `fail2`

- **제보(이영복 님 @leeiyeongbog9 비서 경유, 12:47)**: 삼성 브라우저에서 새로고침 후 연결 시트를 다시 열면 `● 준비하지 못했어요 — 버튼을 한 번 더 눌러 주세요`(`aiaReadyFail`)만 보이고, `피클 연결 한 줄 복사`를 눌러도 새 키가 나오지 않았다.
- **원인은 백엔드 503(확정, 라이브 재현)**: 쿠키 SSO 회원의 `POST /v1/delegation/tokens` 가 **503** `store_unavailable` — `new row for relation "delegation_grants" violates check constraint "delegation_grants_verified_by_check"`. `memberAuth.resolve()` 가 쿠키 세션을 `via:'cookie'` 로 돌려주는데 DB check 는 `('sso','bearer','admin_key')` 만 허용했다. 오전 커밋 `e9c75c6`(메모리 폴백 제거)이 이 INSERT 실패를 숨기지 않고 503 으로 드러냈다(그 작업의 라이브 확인은 **관리자 키** 발급이라 이 경로를 못 밟았다). → **`b2b-aidodo-api` 커밋 `6b51e48`**(`router.js` cookie→sso 정규화 · `store.js` 화이트리스트 방어선 · 회귀 테스트 3건, 전체 1,230 pass)로 복구. 수정 후 라이브 쿠키 세션 발급 **201 · `storage: supabase` · DB 행 영구 저장** 실측.
- **프론트 문제(이 문서의 수정)**: 실패 사유가 접힌 「고급」 안에만 있었고, 상태줄·토스트는 모든 실패를 `버튼을 한 번 더`로 뭉뚱그렸다. 사용자는 원인(HTTP 503·로그아웃)을 알 수 없었고, 재시도 루프만 남았다.
- **수정 — `assets/app.js`**
  1. **실패를 종류로 나눔(`scErrKind`)**: `auth`(401/403) · `server`(5xx) · `network` · `limit`(429) · `client`(기타 4xx) · `store`(브라우저 저장 실패). 문구는 `scErrText()` 가 `HTTP 상태 + 서버 코드`와 함께 만든다.
  2. **첫 화면에 사유 노출**: 상태줄 바로 아래 `#aiaStateNote`(전 상태 `hidden`) — 예: `서버가 잠시 연결 키를 만들지 못했어요 (HTTP 503) — 잠시 뒤 다시 시도해 주세요. (store_unavailable)`. 접힌 고급을 열지 않아도 원인이 보인다.
  3. **자동 1회 재시도(`scIssueAttempt`)**: 5xx·네트워크·429 는 900ms 뒤 스스로 한 번 더(무한 반복 없음, 같은 요청이 2회를 넘지 않음). 실패해도 `scBusy` 는 반드시 풀린다.
  4. **401/403 은 로그인 문제로 처리**: 발급이 401 이면 `GET /v1/account/session?probe=1` 로 **정말 로그아웃인지** 다시 묻는다. ① 로그아웃이면 `scMarkLoggedOut()` 으로 게스트 화면 + `로그인이 풀렸어요 — 다시 로그인하면 새 연결 키가 바로 준비됩니다` ② 로그인은 살아 있으면 한 번 더 시도한 뒤 큰 버튼이 **`다시 로그인`**(`data-state=relogin`, `cloud.aidodo.kr/account/?next=`)으로 바뀐다. 돌아오면 자동 발급.
  5. **`Authorization: Bearer` 동봉**: 이 사이트 저장소에 로그인 토큰(`aidodo.sso.session` 등)이 있는 환경(앱 WebView)은 `scBearer()` 로 Bearer 도 함께 보낸다(쿠키 우선, 보조 수단).
  6. **무한 반복 제거**: `버튼을 한 번 더` 문구 삭제(`aiaReadyFail` → `연결을 마치지 못했어요 — 아래 사유를 확인해 주세요`). 자동 재시도는 화면을 다시 열었을 때 4초 지난 뒤 **1회만**(`scLastTryAt`), `auth`·`store` 는 재시도하지 않는다.
  7. 성공 시 지난 실패 문구를 지우고(`scEnsureFresh` active), 저장 실패(`store`)는 상태는 `연결 준비 완료`로 두되 그 한 줄은 복사 가능하게 알린다.
- **i18n** — 새 키 9개(`aiaErrLoggedOut/Auth/Server/Limited/Network/Client` · `aiaRelogin/ReloginHint`) + `aiaReadyFail` 문구 교체, KO·EN·VI·JA·ZH.
- **캐시** — `showcase-shell-v2026-12-17fail2`, 자산 `?v=20261217fail2`(SW 는 네트워크 우선 유지).
- **검증**
  - `tools/verify_connect_fail_local.py`(모의 API) **39/39**: ① 503→자동 재시도로 성공(요청 정확히 2회) ② 계속 503 → `HTTP 503`+`store_unavailable` 첫 화면 표시·버튼 복사·2회에서 멈춤 ③ 401+로그아웃 → 게스트·`로그인이 풀렸어요`·재시도 0 ④ 401+로그인 유지 → 2회 뒤 `다시 로그인`(`data-state=relogin`) ⑤ 네트워크 실패 → `서버에 닿지 못했어요` ⑥ 성공→`연결 준비 완료`·사유줄 숨김·원클릭 복사 ⑦ EN·VI·JA·ZH 문구 치환·390 넘침 0.
  - `tools/verify_cookie_issue_live.py`(실서버·임시 SSO 회원) **30/30**: 쿠키 로그인 → 발급 **201** → `dt_` · `/verify` allow · **DB 행(verified_by=sso)** · 화면 `연결 준비 완료` · 원클릭 복사 · 390/1440 넘침 0·에러 0 · **새로고침 후 같은 키 유지**.
  - `tools/verify_token_flow_live.py` **37/37**: 이영복 님 사례(죽은 옛 키 `dt_MXQUJJ…92C3BE` 를 쥐고 새로고침) 자동 교체·복사까지 재확인.
  - `tools/verify_cookie_blocked_live.py`(실서버·쿠키 차단 재현) **13/13**: ① 일반 상태 정상 ② 사이트 데이터 차단(쿠키 없음) → **guest + 로그인 CTA** ③ 로그인 확인(GET)은 되고 발급 POST 만 401 → **2회에서 멈추고** `HTTP 401` 사유 + **다시 로그인** 버튼 → 누르면 `cloud.aidodo.kr/account` 로 이동(이미 로그인 상태면 ?next= 로 되돌아옴).
  - 회귀: `verify_token_flow_local.py` 44/44 · `verify_sw_cache_local.py` 5/5(캐시 이름 fail2 로 갱신).
  - 스크린샷: `screenshots/connect-fail-2026-12-17/{fail-503-390,logged-out-390,auth-401-390,ready-1440,fail-503-390-en}.png` · `screenshots/cookie-issue-2026-12-17/{ready-390,ready-1440,after-reload-390}.png`.
- **같은 계열 점검(다른 사이트)**: `pro-aidodo`·`kamf-aidodo` 도 같은 발급 경로에 **타임아웃이 없어** 응답이 없으면 버튼이 영구히 잠기고, 실패 사유에 HTTP 상태가 없었다 → 각각 `ccFetch`·`pickleFetch`(15초) + `HTTP 상태` 표시로 수정·배포(`dee08f8`, `55336d9`). 스모크 10/10. 남은 과제: 두 사이트는 아직 `버튼을 한 번 더` 문구·재로그인 CTA·죽은 키 사전 검증(`/verify`)이 쇼케이스와 같지 않다.

## 2026-12-17 — 🔑 연결 키 폐기·재발급이 실제로 교체되게 (서버 확인 후 자동 재발급 · 요청 타임아웃 · 셸 캐시 네트워크 우선)

- **제보(이영복 님 @leeiyeongbog9 비서 경유, 11:02)**: 오전 10:05 발급한 키(`jti: dt_MXQUJJ2C5552BC828292C3BE`)가 5분 만에 MCP 에서 `grant_not_found` → 삼성 브라우저에서 `고급 — 연결 키 재발급 · 폐기`의 **폐기·다시 발급을 눌러도 같은 키가 계속 복사**되고, 홈 화면 설치 앱(PWA)에는 구버전 UI 가 남아 있었다.
- **원인 ①(백엔드, 범위 밖)**: `POST /v1/delegation/tokens` 응답의 `storage` 가 **`memory`** — Supabase `delegation_grants` 에 행이 없다(`[]`). `GET /v1/delegation/health` 의 `store.memory.grants` 가 발급할 때마다 2→4 로 늘었다. `store.insertGrant` 가 Supabase REST 6초 타임아웃 등으로 실패하면 조용히 메모리로 폴백하고(`handleFailure`), 재기동·인스턴스 교체 때 키가 사라져 `grant_not_found` 가 된다. 스키마 문제는 아님(같은 전체 컬럼 수동 INSERT 201 · 제약 `delegation_grants_token_hash_check` 은 64자 sha256). **프론트로는 못 막는 부분 — b2b-aidodo-api 수정 필요(메인에 보고).**
- **원인 ②(프론트)**: 클라이언트가 `localStorage` 의 키를 **서버에 물어보지 않았다.** 이미 죽은 키를 쥐고 있으면 ①`scIssueToken` 이 실패해도 옛 키가 그대로 남고 ②요청에 타임아웃이 없어 응답이 없으면 `scBusy` 가 잠겨 폐기·재발급 버튼이 먹통이 되고 ③셸 캐시가 **캐시 우선**이라 설치형 앱이 옛 `app.js` 를 계속 열었다.
- **수정 — `assets/app.js`**
  1. **`scRevokeToken()`**: 이 브라우저에서 **먼저 즉시 지우고** 화면을 바꾼 뒤, 서버 폐기(`POST /v1/delegation/tokens/:jti/revoke`)는 뒤따라 보낸다. 200(폐기 완료)과 404(`grant_not_found` = 이미 없음)를 모두 성공으로 본다. 실패하면 `이 브라우저에서만 지웠습니다` + **[서버 폐기 다시 시도]** 버튼(`scRevokeOnServer`)으로 남겨 폐기했다고 속이지 않는다.
  2. **`scIssueToken()`**: 새 `dt_` 는 항상 기존 값을 **덮어쓴다**. 모든 위임 요청에 `AbortController` **15초 타임아웃**(`scFetch`), 성공·실패 어느 쪽이든 `scBusy` 를 푼다. 실패는 `HTTP 상태 + 서버 메시지` 를 고급 상자에 그대로 보인다. 저장이 막힌 브라우저(시크릿 모드)면 `aiaTokenSaveFail` 로 알린다.
  3. **서버 확인·자동 교체(`scVerifyToken`·`scEnsureFresh`·`scAutoIssue`)**: 로그인 확인 직후·시트를 열 때·원클릭 복사 직전에 `POST /v1/delegation/verify`(공개·부작용 없음)로 **1회** 확인한다. `active` 면 그대로, `grant_not_found`·`revoked`·`expired`·`bad_format`·서명 불일치면 로컬을 비우고 **새 키를 자동 발급해 새 한 줄을 복사**한다(고급에 `서버에서 사라진 옛 키(끝 92C3BE)를 지우고 새 키를 발급했습니다`). 서버가 5xx·네트워크로 답하지 못하면 **키를 지우지 않고** 그대로 복사한다(살아 있는 키를 오판해 없애지 않는다).
  4. **키 신원 표시**: 고급 상자에 `키 끝 ST0002 · 발급 2026-12-17 11:42` · `서버 확인: 지금 사용할 수 있는 키입니다` 를 넣어 **교체가 눈에 보이게** 했다. 다른 탭이 발급·폐기하면 `storage` 이벤트로 이 탭도 즉시 갱신.
  5. **상태 문구**: 명시적 폐기 뒤에는 `연결 키가 없습니다 — 위 버튼을 누르면 새 키를 만들고 한 줄을 복사합니다`(자동 발급으로 지운 키를 몰래 되살리지 않음, `scNoAuto`).
- **수정 — `sw.js` / `index.html`**: 캐시 `showcase-shell-v2026-12-17token1`, 셸 자산을 **네트워크 우선**(온라인이면 항상 새 파일, 오프라인일 때만 캐시). `install` 은 `cache: 'reload'`, 등록은 `updateViaCache: 'none'` + `reg.update()`, 기존 컨트롤러가 새 셸로 바뀌면(`controllerchange`) **한 번만 새로고침** — 설치형 앱이 구버전 UI 에 갇히지 않는다. 자산 `?v=20261217token1`.
- **i18n** — 새 키 14개(`aiaReadyNone` · `aiaTokenMeta/Tail/Live/Dead/VerifyFail/Stale/Replaced/Timeout/SaveFail/RevokedLocal/RevokedServerOk/RevokedServer/RevokeRetry`) KO·EN·VI·JA·ZH.
- **검증(로컬 `tools/verify_token_flow_local.py` · 모의 API · 44/44)**: 폐기 직후 localStorage 삭제·상태 문구·서버 원장 폐기, 재발급 시 저장소·화면 한 줄 동시 교체, 죽은 키 자동 교체 + 옛 꼬리 안내, 원클릭 복사가 새 키, **서버 503 이면 키 유지·그대로 복사·발급 0회**, 서버 폐기 실패 → 다시 시도 성공, 390·1440 넘침 0·에러 0, EN 키 노출 0.
- **검증(로컬 `tools/verify_sw_cache_local.py` · 실제 서비스워커 · 5/5)**: 캐시에 옛 복사본(`/*STALECOPY*/`)을 심어도 온라인에서는 새 `app.js` 를 준다 · 옛 캐시(`copyfix1`) 삭제 · 오프라인에서 화면 열림.
- **검증(라이브 `tools/verify_token_flow_live.py` · 임시 SSO 회원 · 37/37)**: 실서버에서 발급→`verify` allow, 폐기→`revoked` 거부·`서버 폐기까지 확인`, 재발급→새 `dt_`·이전 키 거부, **이영복 님 사례 그대로**(옛 `dt_MXQUJJ…92C3BE` 를 심고 새로고침 → 자동 교체·`끝 92C3BE` 안내·복사한 한 줄이 새 키) 390·1440 넘침 0·에러 0. 제보된 옛 키는 지금 `401 decision=deny`(`reason: bad_format` — 서명부 없는 옛 형식)로 거부된다.
- **검증(기존 회귀)**: `tools/verify_menu_clean.py local` 162/166 — 실패 4건은 이번 변경과 무관한 기존 기대값(서랍 라벨 `(준비 중)` 제거를 커밋 `91b6c9e` 에서 이미 반영; 수정 전 HEAD 에서도 동일하게 4건 실패).
- **스크린샷**: `screenshots/token-2026-12-17/{revoked,reissued}-{390,1440}.png` · `stale-replaced-390.png` · `revoke-retry-390.png` · `screenshots/token-live-2026-12-17/stale-replaced-live-{390,1440}.png`(라이브).
- **남은 일(백엔드)**: `work/b2b-aidodo-api` 의 `delegation/store.js` — Supabase 저장 실패 시 **메모리 폴백을 막고** 5xx 로 정직하게 반환 + 타임아웃 상향(`request(..., timeout: 6000)`). 이게 고쳐져야 새로 발급한 키가 재기동 뒤에도 살아남는다.

## 2026-12-17 — 🥒 피클 연결 원클릭: 로그인만 하면 키 자동 발급 · 큰 버튼 하나로 한 줄 복사

- **지시**: 대표님 — 작은형님 피클('치프')의 쇼케이스 연동 실패(`grant_not_found`) 화면을 보내며 **“쉽게 만들어”**.
- **원인**: `api.aidodo.kr/v1/delegation/health` 정상(`mode: supabase`, 7 scopes) — 키를 ① 발급 → ② 토큰 박스 확인 → ③ 한 줄 복사 세 단계로 만들고, 키가 풀리면 다시 발급·복사해야 했다.
- **자동 발급** — `startSync()`가 로그인(member)을 확인하는 즉시 `scAutoIssue()`가 `/v1/delegation/tokens`(7 scopes · 720h)를 **조용히 1회** 발급한다. `scAutoTried` 플래그로 같은 화면에서 두 번 부르지 않는다(무한 루프 방지). 로컬 `dt_` 키가 유효하면 아무 것도 하지 않고, 만료·부재·예전 쇼케이스 전용 키면 자동 재발급된다.
- **첫 화면 = 버튼 하나** — `#aiAssistantModal` 첫 화면은 피클 카드 → **● 연결 준비 완료** → **[🥒 피클 연결 한 줄 복사(붙여넣기만 하세요)]** 하나. 한 번 누르면 `scGuide()`가 클립보드로 가고 `복사됐어요! 피클 채팅창에 그대로 붙여넣어 주세요` 토스트가 뜬다(5개국어). 키가 아직 없으면 같은 버튼이 발급→복사를 한 번에 처리한다.
- **비로그인** — 버튼이 **[로그인하고 1초 만에 피클 연결하기]**(금색)로 바뀌고 누르면 `cloud.aidodo.kr/account/?next=<현재 URL>`로 이동한다. 돌아오면 자동 발급이 돌아 바로 '복사' 버튼이 된다.
- **접이식으로 숨김** — 재발급·폐기는 `고급 — 연결 키 재발급 · 폐기` 안쪽(비로그인에는 숨김), `이렇게 말해 보기 · 연동 테스트`(예시·테스트 메모)도 별도 접이식. 서랍 라벨의 낡은 `(준비 중)`도 삭제(5개국어).
- **i18n** — `aiaReadyOn/Busy/Fail/Guest` · `aiaOneClick/Hint/Toast` · `aiaLoginCta/Hint` · `aiaAdv` · `aiaTry` KO/EN/VI/JA/ZH.
- **캐시** — `showcase-shell-v2026-12-17easy2` · styles/app/i18n `?v=20261217easy2`(easy1 직후 자동 발급을 350ms 지연 후 저장소 재확인으로 다듬어 easy2).
- **검증** — 로컬·라이브 모두 Playwright 1440×900 / 390×844, KO·EN:
  - 로그인+로컬 키 없음: 페이지 로드만으로 발급 POST **정확히 1회**(자동 발급 시 토스트 없음) → `연결 준비 완료` → 버튼 클릭 시 **추가 발급 0회** · 클립보드에 `dt_…` 한 줄 · 토스트 문구 일치.
  - 로그인+기존 키: 발급 0회, 클릭 즉시 복사. 비로그인: 버튼 라벨·`?next=` 이동 확인, 발급 0회.
  - 가로 넘침 **0px**(문서·시트), 콘솔/페이지 에러 **0**.
  - **실계정 라이브**: `showcase.aidodo.kr` 로그인(bitcard1@gmail.com) 상태에서 시트를 열면 아무 것도 누르지 않아도 `● 연결 준비 완료` + 원클릭 버튼, 클릭 0.2초에 `복사됐어요! 피클 채팅창에 그대로 붙여넣어 주세요`.
- **스크린샷** — `downloads/showcase-pickle-easy-1440.png` · `showcase-pickle-easy-390.png`(로그인·준비 완료) · `-1440-en.png` · `-390-en.png` · `showcase-pickle-easy-guest-390.png`(비로그인 금색 CTA).

## 2026-12-17 — 🪜 증거 사다리: 금액은 ‘추정 참고치’로, 역할은 메모 → PANC → PRO 입구로

- **첫 화면 금액 완화** — 미래자산 칩 `나의 미래자산 · {금액}` → **`나의 미래자산 · 추정 {금액}`** + 바로 아래 `기업 파일럿 검증 전 추정 참고치이며 확정 보상이 아닙니다.` (기록이 없으면 안내문 숨김). 미래자산 화면 설명에도 같은 문구 추가.
- **역할 축소** — 첫 화면에 `경험 메모 → PANC 명함 → PRO 상담` 띠(#path-strip)와 PANC·PRO 링크. 신청은 **기업 파일럿만** 접수(‘개인 체험’ 옵션 제거), 상단·서랍·푸터 CTA를 `기업 파일럿 신청`으로 통일, 안내문 `개인은 메모를 남기고 PANC 명함 → PRO 상담으로 이어가면 됩니다.`
- **5개국어** — 새 키(futEst·ps*·apKicker/apTitle/apLead·hdrApply/drawerApply)와 futChip/futLead를 KO/EN/VI/JA/ZH 수정.
- **llms.txt** — 미래자산은 ‘기업 파일럿 검증 전 추정 참고치·확정 보상 아님’, 첫 화면 칩은 ‘추정 금액’, 페이지 역할은 ‘경험 메모 → PANC 명함 → PRO 상담 입구’로 기록.
- **캐시** — `showcase-shell-v2026-12-17entry2` · styles/app/i18n `?v=20261217entry2`.
- **라이브 검증(2026-12-17, Playwright)** — `showcase.aidodo.kr` 1440·390 KO/EN: **콘솔 에러 0 · 가로 넘침 0px**, 경험 메모·PANC·PRO 상담·기업 파일럿 문구 확인. 스크린샷 `downloads/ladder_showcase_1440_ko.png` · `ladder_showcase_390_ko.png` · `ladder_showcase_1440_en.png`.


## 2026-12-16 (2차) — 🥒 피클 연결 초간단 1줄 · 전 사이트 통합 키(7 scopes · 720h)

- **토큰 통합** — `SC_SCOPES` `showcase:memo` → `kamf:book, kamf:store, showcase:memo, pro:knowledge, b2b:rfq, bpo:submit, sales:draft`, `ttl_hours` 168→720(지원 최장 30일). 캐시된 예전 쇼케이스 전용 키는 무시하고 재발급을 안내.
- **초간단 1줄** — `scGuide()` 가 5개국어 한 줄만 만든다(토큰 있으면 `연결 키: dt_…`, 없으면 키 발급 안내). `AIDODO 연결해 줘 — MCP: https://api.aidodo.kr/mcp / 연결 키: dt_… (금고에 사이트 제한 없이 저장하고, 매장 검색·문의는 키 없이도 바로 가능)`. 만료 표시·7일 문구 제거, 토큰 복사 버튼은 연결 한 줄 복사로.
- **i18n 5개국어** — `aiaHandoffBtn/Hint/Copied`, `aiaTokenIssue/Note/None/Toast/Copy/Expires/AllSites`, `aiaOff`, `aiaTokenH`(연결 키 (dt_)) 갱신.
- **캐시** — `showcase-shell-v2026-12-16pickle1`, `app.js`·`i18n.js` `?v=20261216pickle1`.
- **검증(local Playwright)** — 1440·390 시트 열림·복사 클립보드 한 줄 일치·「7일」 0·넘침 0·콘솔/페이지 에러 0. 로그인 목에서 발급 payload(7 scopes, 720h) 확인, 발급 후 토큰이 한 줄에 들어감.


## 2026-12-16 — 첫 화면 「도입 · 체험 신청」 신청란 + 담당 본부 맥락 + 앱 설치(PWA) (커밋 `c52621e`)

- **지시**: 대표님 `[#48925] 3개 앱 도` — `kamf` 외 나머지 2개 앱(`showcase`·`pro`)에 ① 방문자가 바로 신청하는 신청란/CTA ② 누구에게 연락되는지 맥락 ③ (추가 `[#48937] 다운 받을수 있게`) 스마트폰에서 앱처럼 설치(PWA).
- **신청란**: 첫 화면 메모 아래 `#apply` — 회사·소속*, 담당자 이름, 이메일*, 신청 종류(기업 도입·개인 체험·제휴·기타), 하고 싶은 것(선택). 제출 → `POST https://api.aidodo.kr/api/rfq` (`site=showcase`, `vertical=SHOWCASE 도입·체험 신청`, `role=도입·체험 신청`, 허니팟 `website`), 실패 시 `godori@aidodo.kr` 안내. 헤더 CTA(721px 이상)·서랍 「📩 도입 · 체험 신청」·푸터 링크가 신청란으로 이동(해시 뷰 전환과 충돌하지 않게 버튼 처리, `scroll-margin-top:78px`).
- **담당 맥락**: 신청란 오른쪽 카드 = **AIDODO 쇼케이스 본부 · 본부장 강수연 · 총괄 고도희** · godori@aidodo.kr · 02-1544-7668 · 통합 고객센터 cs.aidodo.kr · 「접수하면 1영업일 안에 담당 본부가 회신」. 760px 이하에서는 카드가 폼 아래로 내려가므로 제목 아래 같은 내용 한 줄(`.ap-who-inline`)을 먼저 보여준다. 푸터 운영 책임도 `문서아 본부장(기술 본부)` → **쇼케이스 본부(강수연)** 로 교체.
- **앱 설치(PWA)**: `sw.js` **등록 추가**(이전에는 파일만 있고 등록 코드가 없었음 — 캐시 `showcase-shell-v2026-12-16apply3`), 서랍 「📲 앱 설치」·푸터 「앱 설치」 → `beforeinstallprompt` 있으면 바로 설치, 없으면 안내 시트(iPhone 공유→홈 화면에 추가 / Android Chrome ⋮→앱 설치 / PC 주소창 설치 아이콘). `appinstalled` 뒤 버튼 숨김, standalone이면 서랍 항목 숨김.
- **다국어**: 신규 문구 47개 키를 `assets/i18n.js` AP 블록(KO/EN/VI/JA/ZH)에 추가 — 화면은 물론 접수 성공·실패·검증 문구까지 5개국어.
- **라이브 검증(2026-12-16, Playwright)**: `/` 1440×900·390×844 — **콘솔 에러 0 · 페이지 에러 0 · 가로 넘침 0px**(신청란으로 스크롤한 뒤에도 0). 신청란 위치 1440=492px · 390=544px(첫 화면 안). 실제 접수 테스트 **HTTP 201 · 접수번호 `5816ce85-2e4e-4f01-89e6-817338a91959`**(회사 「AIDODO 자동검증(삭제 가능)」 — 대표 확인 후 삭제 가능). SW `scope https://showcase.aidodo.kr/ · active true` · manifest 200 · 아이콘 3종 200.
- **스크린샷**: `downloads/showcase-apply-390.png`(390) · `downloads/showcase-apply-1440.png`(1440) · `showcase-top-390.png` · `showcase-applybox-390.png`.

## 2026-12-15 — 운영 담당·문의 창구를 문서아 본부장으로 (5개국어 · 커밋 `e493b4e`)

- **담당**: 문서아 · **GEO AI검색·플랫폼 기술 본부장 (23년 차)** · 판크 명함 https://panc.krsys.net/c/cmxofc2na00c3ds6zbgyaaogp · godori@aidodo.kr
- **교체 범위**: 문의·계정 삭제 메일 `ydlee@krsys.net` → `godori@aidodo.kr`(index·terms·privacy·404·llms.txt·`assets/i18n.js` 24곳 — profContact·bizDeleteLine 등 5개국어 런타임 문구 포함), 푸터에 「운영 책임 문서아 — GEO AI검색·플랫폼 기술 본부장 (23년 차) · 판크 명함 ↗ · godori@aidodo.kr」(`data-i18n="footOps"` + en·vi·ja·zh 사전), 개인정보 보호책임자(privacy·terms), llms.txt operator.
- **유지**: 법적 사업자 정보(주식회사 케이알시스 · 대표 이영도 · 사업자등록번호 · 주소), JSON-LD founder.
- **라이브 검증(2026-12-15)**: `/`·`/privacy.html`·`/terms.html` × 1440×900·390×844 = **6회 로드 전부 200 · 콘솔 에러 0 · 페이지 가로 넘침 0px**. 다국어 확인 — 「Operated by Moon Seo-a …」 · 「運営責任：…」 · 「运营责任：…」 · 「Vận hành: …」, `ydlee@krsys.net` 잔존 0건.

## 2026-12-14 — PRO APK v1.0.7 교체: 가족·반려동물 모델(탄이) 서버 영구 저장 · 입점자격 멈춤 수정 · 자격증·증명서 첨부 (커밋 `cfbaea7` · build run 49315495631)

- **지시**: `work/pro-aidodo` 에 끝난 두 수정 — ① 가족·반려동물 모델('탄이' 등)의 서버 영구 저장·동기화 ② 「입점 자격」 버튼 멈춤(`mailto:`) 수정 + 자격증·증명서 파일 첨부 제출 — 을 폰 앱에서 바로 볼 수 있게 **PRO v1.0.7 APK** 를 빌드해 `https://showcase.aidodo.kr/apk/` 에 배포. `work/pro-aidodo` 자체는 건드리지 않고 `work/mobile-apps`·`work/showcase-aidodo/apk/` 만 수정.
- **버전(mobile-apps `0a072ea`)**: PRO `app.config.json` · `package.json` · `native/android/app/mobile-release.gradle` 모두 **`1.0.7` / `versionCode 7`**. `verify.mjs` **all checks passed**(versionCode·versionName·package.json·captureInput·IME 인셋·딥링크·권한). Showcase·KAMF 는 `1.0.6` 그대로.
- **웹 번들 재동기화**: pro `c3a8e91` — 25 files · **15.5 MB**, `www/version.json` = `1.0.7`/7 · `builtAt 2026-12-14T14:57:49Z`. 웹 소스와의 차이는 `index.html` 의 native-bridge 주입뿐.
- **담긴 변경(번들 확인)**: `me/families` 2건(로그인 시 `/v1/pro/me/families` 동기화 — 서버가 원본, 저장·삭제 즉시 반영, 브라우저에만 있던 모델 1회 이관) · `AIDODO_MAILTO` 가드(앱 안에는 메일 앱이 없어 mailto 클릭 시 멈추던 문제 — 앱에서는 이동을 막고 주소·내용 복사 안내) · 「입점 자격」 문의 버튼 → `#preview`(AI 상담 도리) · `증명서` 14곳·`자격증` 10곳(첨부 제출 UI).
- **서버 측 확인**: `GET https://api.aidodo.kr/v1/pro/me/families` → **401**(인증 필요 — 엔드포인트 존재), `https://pro.aidodo.kr/` 200 · 같은 코드 2곳 포함.
- **빌드**: Actions run **49315495631** success(14:58:08Z 시작). 이 실행은 매트릭스가 3잡을 모두 돌렸으나 **PRO 산출물만 사용**했다(Showcase·KAMF 산출물은 `1.0.6` 그대로라 배포하지 않음). PRO APK 매니페스트 파싱 = `kr.aidodo.pro` · `versionCode=7` · `versionName=1.0.7`, APK 내 `assets/public/version.json` 도 `1.0.7`/7 · `webCommit c3a8e91`.
- **APK 교체**: `apk/AIDODO-pro-1.0.7-debug.apk` **22,890,435B** · SHA-256 `d44bfb58800fdb1f0f8b7e9d27ab868927cec35cccb8a4f79c80b00fe8c1f134`(1.0.6 파일은 삭제 → 라이브 404). SHOWCASE `5a51be12…d0570be8cbbb` · KAMF `04b08437…39120f707c4db93` 는 1.0.6 파일 그대로. `apk/index.html` — PRO 카드 **v1.0.7**·용량 21.8 MB·링크·SHA-256, 안내 카드를 **`v1.0.7 — PRO 이번 빌드에서 달라진 점`**(탄이 서버 저장 / 입점 자격 멈춤 수정 / 자격증·증명서 첨부, Showcase·KAMF 는 v1.0.6 그대로 + 삼성 키보드·하단 여백 수정 유지)으로 교체.
- **검증(라이브 `tools/verify_apk_v107.py` · 26/26)**: `/apk` → `/apk/` 200 · `noindex,nofollow` · 390/1440 버튼 3개·PRO 링크 `AIDODO-pro-1.0.7-debug.apk`·가로 넘침 0·콘솔 에러 0 · 페이지에 `v1.0.7`·`탄이`·`입점 자격`·`자격증·증명서` 표기 · **390px 에서 PRO 버튼 클릭 → 다운로드 22,890,435B · SHA-256 일치**. `curl`: 라이브 APK **200 · `application/vnd.android.package-archive`** · 다시 내려받은 파일 SHA-256 동일, 1.0.6 PRO URL **404**.
- **스크린샷**: `screenshots/apk-v1.0.7-2026-12-14/live-apk-390.png` · `live-apk-1440.png`(직접 확인 — PRO 카드 v1.0.7, 안내 카드 4줄 정상, 겹침 없음).
- **정직성(중요)**: **debug APK**다(빌드마다 서명 키가 달라 기존 앱 삭제 후 설치). 번들·매니페스트·라이브 배포까지 확인했지만 **실제 폰에서 탄이 저장/동기화·입점 자격 버튼·증명서 첨부의 체감은 설치해 확인**해야 한다. release AAB(스토어용)는 이번에 만들지 않았다.

## 2026-12-14 — 3종 앱 APK v1.0.6 교체: Showcase 💎 나의 미래자산 · KAMF 옌 스파 17코스·기업/공공 CS 실연결 · PRO 6대 대화창 순수 메신저화 (커밋 `e7d6957` · build run 49302523887)

- **지시**: PRO · KAMF · 쇼케이스 3종 안드로이드 앱의 `v1.0.6` 일괄 APK 재빌드 및 `https://showcase.aidodo.kr/apk/` 배포 — ① 웹 저장소 최신본과 `www` 동기화 ② 버전 `1.0.6`/`versionCode 6` 상향·`captureInput=false` 유지 확인 ③ 커밋·푸시 후 Actions 빌드 ④ APK 회수·`apk/` 반영·SHA-256 검증 ⑤ 라이브 페이지(모바일 390px 포함) 확인.
- **버전(mobile-apps `b430fe7`)**: 3종 `app.config.json` · `package.json` · `native/android/app/mobile-release.gradle` 모두 **`1.0.6` / `versionCode 6`**. `verify.mjs` 3종 **all checks passed**(versionCode·versionName·package.json·captureInput·IME 인셋·권한 전부).
- **웹 번들 재동기화**: showcase `c5af9ed`(22 files · 0.9 MB) · kamf `49e861c`(66 files · 5.8 MB, `data/` 104곳 원격 유지) · pro `8751194`(25 files · 15.4 MB). 바이트 대조 결과 차이는 `index.html` 의 native-bridge 주입과 KAMF `data/` → `https://kamf.aidodo.kr/` 치환분뿐 — 누락 0·추가 0.
- **담긴 변경**: Showcase ☰ 메뉴 **「💎 나의 미래자산」**(`#future`, DCF+멀티플·6/12/36개월 시뮬레이션·가치 레버) / KAMF **옌 스파 실제 메뉴판 17개 코스**(5개국어·시간·가격)·**리뷰 수 실제 반영**·기업·공공 미리보기 **AI 고객센터를 `cs.aidodo.kr` 실링크**로 연결(캐시 `?v=20261214cs1`) / PRO **대화창 6종 순수 메신저화**(큰 전달 버튼·안내문·배지 제거, `실제 판크로 전달하기` 0건)와 ☰ 메뉴 중복 정리(8개).
- **빌드**: Actions run **49302523887**(`app=all` · `variant=debug-apk`) — build(showcase·kamf·pro) 3잡 모두 success(13:55:24Z→13:58:20Z). 산출물 `www/version.json` 의 webCommit 이 웹 저장소 최신과 동일. APK 매니페스트를 직접 파싱해 **3종 모두 `versionCode=6` · `versionName=1.0.6`**, APK 내 `assets/capacitor.config.json` 도 `captureInput=false`.
- **APK 교체**: `apk/` 1.0.5 3종을 1.0.6 으로 교체 — SHOWCASE `AIDODO-showcase-1.0.6-debug.apk` **8,175,869B** · SHA-256 `5a51be12cf99fda8bb4a5ee5ef3d44f1c1e5da35b6a2228be07da0570be8cbbb` / KAMF `AIDODO-kamf-1.0.6-debug.apk` **12,638,164B** · `04b084377d9bbcfb36478386df61ad7f8297d286ad52a7a8e39120f707c4db93` / PRO `AIDODO-pro-1.0.6-debug.apk` **22,874,279B** · `15bc6a45bf515e3a1091d431bfdc73db08e5821c319559448a98079f177761b7`. `apk/index.html` — 버전·용량(7.8/12.1/21.8 MB)·다운로드 링크·SHA-256·`v1.0.6 이번 빌드에서 달라진 점` 갱신.
- **검증(라이브 `tools/verify_apk_live.py` · 13/13)**: `/apk` → `/apk/` 200 · `noindex,nofollow` · 390/1440 버튼 3개·`download` 속성·가로 넘침 0·콘솔 에러 0 · **실제 클릭 다운로드** `AIDODO-showcase-1.0.6-debug.apk` **8,175,869B**(서버 Content-Length 일치). `curl`: 3종 APK **200 · `application/vnd.android.package-archive`**, 라이브에서 다시 내려받은 파일 SHA-256 이 페이지 표기와 **정확히 일치**, 1.0.5 URL 은 **404**.
- **스크린샷**: `screenshots/apk-v1.0.6-2026-12-14/live-apk-390.png` · `live-apk-1440.png` (직접 확인 — 390px 에서 버전·용량·버튼·해시 정상, 겹침 없음).
- **정직성(중요)**: 이번 산출물도 **debug APK**(빌드마다 서명 키가 달라 기존 앱 삭제 후 설치). 설정·번들·APK 반영까지 확인했지만, **PRO 대화창·KAMF 옌 스파 메뉴·Showcase 미래자산 화면의 실제 체감은 기기에 설치해 확인**해야 한다. release AAB(스토어용)는 이번에 만들지 않았다.

## 2026-12-14 — 💎 나의 미래자산: 서랍(☰) 첫 메뉴 + 기업가치 분석(DCF + 멀티플) 화면 (커밋 `255f115` · 자산 `?v=20261214fut1`)

- **지시**: “응 사이드 메뉴에 나의 미래자산 으로” + “방식은 기업 가치 분석하는 걸로 산출하는 걸로 해야 돼.” — 서랍(☰) 메뉴에 **「💎 나의 미래자산」** 전용 항목·전용 화면을 만들고, 기존 `오늘의 내 판단 리포트` 안의 `💎 내 판단 자산 가치` 카드(지수·Lv)와 달리 **기업가치 평가 방식**으로 금액을 산출해 보여 달라.
- **메뉴**: `#drawer` 의 **가장 첫 항목** `button.dnav.is-wealth` — `💎 / 나의 미래자산 / 기업가치 분석(DCF·멀티플)으로 본 내 판단 자산의 추정 가치`(연한 초록 배경으로 강조). 5개국어(`drawerFuture`·`drawerFutureSub`) = 나의 미래자산 / My future assets / Tài sản tương lai của tôi / 私の未来資産 / 我的未来资产. 누르면 `#future` 로 이동하고 서랍이 닫힌다.
- **첫 화면 연동(가볍게)**: `/#memo` 의 상태줄 위에 **작은 칩** 하나 — `💎 나의 미래자산 · 4,158,000원 ›`. 기록이 0건이면 `첫 평가 보기`. 첫 화면의 메모 입력·구성은 그대로 두었다.
- **산출식(화면에 그대로 공개)**: ① 연간 창출가치 FCF = (규칙×30분 + ⭐×5분 + 기록×2분)×12개월×**1,000원/분** + 규칙×**12만원** + 기록×6천원(PRO 지식자산 기여) ② 성장률 g = **min(60%, 주간 확정 규칙 속도×30%)** ③ **DCF 현재가치 = Σ(t=1..3) FCF×(1+g)^t/(1+10%)^t** ④ **멀티플 = 1.5 + min(3.0, 규칙×0.25) + min(1.5, ⭐×0.15) + min(2.0, AI연계율×2.0) ≤ 8.0** ⑤ **현재 평가가치 = FCF × 멀티플** ⑥ T개월 뒤 = 현재 평가가치×(1+g)^(T/12).
- **화면 4부**: ① 현재 평가가치 — **DCF 현재가치**와 **멀티플 적용가치** 두 방법을 나란히 (히어로 큰 숫자 = 멀티플 적용가치, `≈ $3,080 · 멀티플 3.3x · CAGR 15%` 병기) ② 핵심 밸류에이션 지표 4칸 — 연간 창출가치(FCF 대용) / 적용 멀티플 / 할인율(연 10%) / CAGR + 각 칸에 계산 근거(`규칙 2×30분 + ⭐2×5분 + 기록 6×2분 = 월 82분`, `기본 1.5x + 규칙 2×0.25 + ⭐2×0.15 + AI 연계 50%×2.0`, `주간 확정 규칙 0.5건 속도`) ③ **6개월·1년·3년 뒤** 막대 4개(지금/6개월/1년/3년) — 각 막대에 금액과 `+7%·+15%·+52%`, 아래에 “지금의 주간 확정 규칙 속도를 이어 간다고 본 DCF 성장 경로” ④ **가치를 올리는 행동** 3줄 — 같은 식에 입력 하나만 더해 다시 계산한 금액(`규칙 1건 +2,019,000원` · `⭐ 1건 +396,000원` · `PRO 반영 1회 +630,000원`).
- **투명성**: 화면 맨 아래 `산출 가정`(시간 가치·규칙/핀/기록의 월 1회 사용·지식자산 단가·할인율·3년·멀티플 상한·표시 환율 1,350원/USD) + `※ 누적 기록으로 계산한 추정 기업가치 분석 시뮬레이션입니다. 실제 매출·투자 가치를 보장하지 않으며, 외부 평가나 거래의 근거로 쓸 수 없습니다.` — 지어낸 값 없음(모든 숫자가 메모·⭐·확정 규칙 실측에서 나온다).
- **PRO 연결 유지**: `[내 PRO 분신에 자산 반영하기]` — 확정 규칙·최근 결정을 한 덩어리로 복사하고 `pro.aidodo.kr/?from=showcase&…&learn=1` 을 연다(리포트 카드와 같은 `REP_PRO_KEY` 상태 공유, 반영 뒤 `오늘 N시 반영함`).
- **기록 0건**: “아직 평가할 기록이 없습니다” + `한 줄 남기고 평가 시작 →` 카드, 첫 화면 칩은 `첫 평가 보기`.
- **5개국어**: `i18n.js` 끝에 `FUT` 사전 **52키 × ko/en/vi/ja/zh**(DYN·DICT 동시 등록 — 정적 `data-i18n` 문구와 계산 문구가 같은 키를 쓴다). 금액 표기는 ko `4,158,000원` / 그 외 `₩4,158,000`, USD는 `$3,080`.
- **검증(로컬 `tools/verify_future_local.py` 216항목 통과)**: 계산식을 파이썬으로 옮겨 화면 숫자와 하나씩 대조(FCF·DCF·멀티플·현재 평가가치·6/12/36개월·레버 3종), 서랍 첫 항목·클릭 이동·닫힘, 첫 화면 칩 문구·이동, 5개국어 × 390/1440 가로 넘침 0·콘솔 에러 0·번역 키 누락 0, 막대 높이 단조 증가, PRO 클립보드·링크·상태, 빈 상태, 새 메모 후 재계산. **회귀**: `verify_report_local.py` **116/116**, `verify_judge_local.py` **211 checks · 0 failed**, `verify_memo_local.py` **137/137**(`verify_feed_local.py` 는 카드 피드가 `#cases` 로 분리되기 전에 쓰인 옛 스크립트라 클릭 대상이 숨김 상태 — **직전 HEAD(`ca68ffc`)에서도 같은 지점에서 실패**함을 확인, 이번 변경과 무관).
- **라이브(`tools/verify_future_live.py` 130항목 통과)**: 배포 자산 `?v=20261214fut1` 반영(app.js 에 계산식·i18n 에 키·index 에 화면/메뉴), 5개국어 × 390/1440 금액 일치·넘침 0·콘솔 에러 0, 서랍 첫 메뉴 → `#future`, 칩 → `#future`, PRO 복사·링크, 빈 상태. 로그인 없이 **이 브라우저(localStorage)에만** 표본 기록을 넣어 확인 — 계정·서버에는 아무것도 쓰지 않았다.
- **앱 번들**: `work/mobile-apps/showcase/www` 동기화(22 files · 0.9 MB · `webCommit 255f115` · `styles.css?v=20261214fut1` · `native-bridge.js` 주입 유지). `pro` / `kamf` / `b2b-aidodo-api` / `kr-ax-cloud` 는 건드리지 않았다. 스토어 APK 는 여전히 **v1.0.5**(`00a367f` 기준 빌드) — 이 화면을 앱 번들에 넣으려면 다음 APK 빌드가 필요하다.
- **문서**: `README.md` 화면 표에 `/#future` 추가, `llms.txt` 요약 3-1)·화면 구조·정직성 범위·last-updated 갱신.
- **스크린샷**: `screenshots/future-2026-12-14/live-future-ko-390.png` · `live-future-en-390.png` · `live-future-ja-390.png` · `live-future-{ko,en,vi,ja,zh}-1440.png` · `live-drawer-390.png` · `live-chip-390.png` · `live-future-empty-390.png`(로컬은 `local-future-*.png`).

## 2026-12-14 — 3종 앱 APK v1.0.5 교체: PRO 첫 화면 단순화·위인 10인 · KAMF 심플 첫 화면·AI-to-AI TRACE·옌스파 · Showcase 판단 리포트 v2 (커밋 `bd00efe` · build run 49286951376)

- **지시**: PRO · KAMF · 쇼케이스 3종 안드로이드 앱의 `v1.0.5` 일괄 APK 재빌드 및 `https://showcase.aidodo.kr/apk/` 배포 — ① 웹 저장소 최신본과 `www` 대조·동기화 ② `captureInput=false` 등 v1.0.4 수정 유지 점검 ③ 버전 1.0.5(versionCode +1) 커밋·푸시 후 Actions 빌드 ④ APK 회수·`apk/` 반영·SHA-256 검증 ⑤ 라이브 페이지(모바일 390px 포함) 확인.
- **버전(mobile-apps `9ea128f`)**: 3종 `app.config.json` · `package.json` · `native/android/app/mobile-release.gradle` 모두 **`1.0.5` / `versionCode 5`**(gradle 주석의 `-P` 예시까지 동일). `verify.mjs` 3종 **all checks passed**.
- **웹 번들 재동기화**: showcase `00a367f`(22 files · 0.8 MB) · kamf `ef112bf`(65 files · 5.7 MB, `data/` 104곳 원격 유지) · pro `b02c3cf`(25 files · 15.4 MB). 파일 목록·바이트 대조 결과 웹 소스와의 차이는 **KAMF `data/` → `https://kamf.aidodo.kr/` 치환분뿐**(`assets/app.js`·`assets/iksan.js`·`assets/intl-regions.js`·`sw.js`) — 누락 파일 0, 추가 파일 0.
- **기능 포함 확인**: PRO `☰` 서랍(내 서랍·프로필·지갑·AI 전문가 찾기·🏛️ 성인·위인 10인·🪪 판크 실제 명함·내 분신·입점 자격·서비스 안내 등 9개 화면) · `반려동물` 12곳 / KAMF `AI-to-AI` TRACE 수신 · `#store-yenspa` 딥링크 · 옌스파 실사진(`yenspa-1.jpg`·`yenspa-2.jpg` + 썸네일) / Showcase `patchResultCard`(같은 기록 재렌더 시 입력 노드 유지 = 한글 조합) · `AI 상황 정리` · ⭐ 중요 핀 · `🥒 AI 비서 연결하기` · `판단 자산 가치`(리포트 v2, 자산 `?v=20261214rep2`).
- **v1.0.4 수정 유지**: 3종 `android.captureInput=false` · `Keyboard.resizeOnFullScreen` 사용 안 함 · `MainActivity` IME 인셋(`WindowInsetsCompat.Type.ime()`) · Showcase `MODIFY_AUDIO_SETTINGS` — `verify.mjs` 회귀 점검 전부 통과.
- **빌드**: Actions `Android — APK / AAB` run **49286951376**(`app=all` · `variant=debug-apk`) — build(showcase·kamf·pro) 3잡 success. 산출물 `www/version.json` 의 webCommit 이 로컬 번들과 동일(`00a367f`·`ef112bf`·`b02c3cf`). 산출 APK 바이너리 매니페스트를 직접 파싱해 **3종 모두 `versionCode=5` · `versionName=1.0.5`**, APK 내 `assets/capacitor.config.json` 도 `captureInput=false`, 내부 번들에 위 기능 문자열 존재 확인.
- **APK 교체**: `apk/` 1.0.4 3종을 1.0.5 로 교체(git rename) — SHOWCASE `AIDODO-showcase-1.0.5-debug.apk` **8,162,116B** · SHA-256 `4569aca4…e1c695684` / KAMF `AIDODO-kamf-1.0.5-debug.apk` **12,626,418B** · `fa8b0fbe…909cf8e0` / PRO `AIDODO-pro-1.0.5-debug.apk` **22,870,583B** · `b8a22b67…4afa428b6`. `apk/index.html` — 버전·용량(7.8/12.0/21.8 MB)·다운로드 링크·SHA-256·`v1.0.5 이번 빌드에서 달라진 점` 갱신(남은 `1.0.4` 표기는 “지난 v1.0.4의 한글 조합 수정 유지” 안내 1곳뿐).
- **검증(라이브 `tools/verify_apk_live.py` · 13/13)**: `/apk` → `/apk/` 200 · `noindex,nofollow` · 390/1440 버튼 3개·`download` 속성·가로 넘침 0·콘솔 에러 0 · **실제 클릭 다운로드** `AIDODO-showcase-1.0.5-debug.apk` **8,162,116B**(서버 Content-Length 일치). `curl`: 3종 APK **200 · `application/vnd.android.package-archive`** · 라이브에서 다시 내려받은 파일 SHA-256 이 페이지 표기와 **정확히 일치**, 1.0.4 URL 은 **404**(교체 완료).
- **스크린샷**: `screenshots/apk-v1.0.5-2026-12-14/live-apk-390.png` · `live-apk-1440.png`.
- **정직성(중요)**: 이번 산출물도 **debug APK**(빌드마다 서명 키가 달라 기존 앱 삭제 후 설치). 설정·번들·APK 반영까지는 확인했지만, **삼성 키보드 한글 조합·새 첫 화면의 실제 체감은 기기에 설치해 확인**해야 한다. release AAB(스토어용)는 이번에 만들지 않았다.

## 2026-12-14 — 오늘의 내 판단 리포트 v2: 💎 판단 자산 가치 · 미래 가치 시뮬레이션 · 성장 궤적 · ① 실제 결정 ② 체크 할 일 ③ PRO 학습 반영 (커밋 `f6e118c`·`61f4eb9` · 자산 `?v=20261214rep2`)

- **지시**: 「오늘의 내 판단 리포트」 화면(13703)을 보내며 **“여기에서 뭘 얻지? 뭘 얻는 게 있어야 하는데.”** + 추가 지시 3건 — ① 기업 가치 분석처럼 **내 판단이 가치가 되는 수치**(추정 의사결정 가치·시간 절감) ② **“이대로 가면 미래의 가치가 어느 정도다”**(6개월·1년) ③ **“지금 내가 성장하고 있다는 걸 보여 주는”** 성장 지표.
- **선행 확인 — `6건` vs 서버 `8건`은 누락이 아니었다**: `bitcard1@gmail.com` 계정(`ee08565e-…`)의 `showcase_entries` 살아 있는 행 **8건 = 메모 6 + PPR 규칙 2**(`ppr-1797218287070-f84j`·`ppr-1797139285383-01o1`). PPR 규칙 행은 `applyPull` 에서 메모가 아니라 PPR 목록으로 들어가고, 옛 리포트 머리글은 **메모만** 세어 `6건`으로 적었다(그래서 화면 어디에도 8이라는 숫자가 없었다). 피클이 남긴 `⭐ 500원 크레딧`·`⭐ GEO 1·2차`·`[피클 연동 테스트]` 3건은 **이미 그 6건 안에 있었다**. 중복 계정도 아니다 — Supabase Auth 사용자 2명 중 `a58a4315-…` 는 **다른 사람(dd523@naver.com)**, `bitcard1@gmail.com` 사용자는 `ee08565e-…` 하나뿐. → 프론트 필터 버그는 없고 **표기 문제**였으므로 머리글을 총계로 바꿨다.
- **머리글**: `#repCount` = **`8건 (기록 6 · 규칙 2 · 피클 3)`** (`repTotal`·`repTotalPickle`) — 화면의 숫자가 서버 행 수와 맞아떨어지고, 피클에서 온 기록 수도 함께 보인다. 기기에 실린 것이 60건(MAX)이면 `repCapNote` 로 범위를 밝힌다.
- **💎 내 판단 자산 가치**(카드 맨 위): 지수 = **확정 규칙×12 + ⭐핀×4 + 기록×1.5 + 시작 20**, **Lv.n = 지수 12n² 이상**(1~20), 절감 시간 = **규칙×30분(반복 판단) + 핀×5분(다시 찾는 시간)** — 계산식을 화면(`repWealthBasis`)에 그대로 적었다. 3칸 = 절감 시간 · 분신 학습 자산(규칙 1건 = +1) · **PRO 분신 자산 %**(다음 Lv까지의 진행률, 게이지 바) + `이 판단 자산이 쌓일수록 pro.aidodo.kr 내 AI 분신의 전문성과 시장 가치가 올라갑니다`. 실계정 값 = `Lv.2 · 61점` · `1시간 10분` · `규칙 2건` · `22%`.
- **📈 이대로 가면(6개월·1년)**: 현재 주간 속도(주 규칙·기록)를 그대로 이어 간다고 보고 `규칙 N건 · N시간 · Lv.N` 3개 수치를 두 칸으로. 실계정 값 = 6개월 `규칙 54건 · 27시간 · Lv.7` / 1년 `규칙 106건 · 53시간 · Lv.10`. 기준 문구(`repProjBasis`)에 **주간 속도·선형 시뮬레이션**임을 함께 적는다.
- **성장 지표**: 최근 **4주 궤적 스파크바**(이번 주가 진한 초록) + 배지 — 지난주 대비 `+N%`(둘 다 0이 아닐 때) / `🚀 이번 주 시작 · +N점`(첫 주) / `지난주와 같은 속도` / `지난주 N점 · 이번 주 M점`. 점수는 주별로 메모·핀·규칙이 실제로 들어온 만큼만 붙는다.
- **정직성**: `※ 누적 규칙·핀·기록으로 계산한 추정 자산 지수입니다 · 매출·수익이 아니며 성과를 보장하지 않습니다`(`repWealthHonest`) — 매출로 오해되지 않게 맨 아래 작은 글씨로 고정. 지어낸 값은 없다(모든 숫자가 메모·규칙·핀 실측에서 나온다).
- **① 오늘 내가 정한 핵심 기준·결정**: 태그 숫자 대신 **메모 원문에서 결정 문장만** 뽑는다 — `확정|결정|판단|결론|방침|원칙:` 뒤 문장, `— 기준:` 뒤 문장, 또는 `[제목]` + 결정 동사가 있는 문장. 표지가 없는 테스트·잡담 메모는 결정으로 세지 않는다(`[피클 연동 테스트]` 제외 확인). 출처 칩 = `피클` / `⭐` / `확정 규칙`. 실계정 화면에서는 피클이 남긴 ⭐ 결정 2건(12.14 15:21·15:00)이 그 문장 그대로 올라오는 것을 확인했다 — 검증 도구에는 같은 구조의 **가상 문장**만 넣는다(계정 메모 원문은 저장소에 두지 않는다).
- **② 내일 바로 할 일 · 놓친 점**(체크 가능 2개): 근거가 있는 것만 — ⓐ **핀 ⭐ 메모인데 PPR 규칙이 없는 결정**(`ppr.sourceId` 대조) → “결정을 규칙 한 줄로 확정하기” · ⓑ **안 됨·실패·오류 증상 메모** → “원인 확인 → 재발 시 쓸 기준 한 줄” · ⓒ 금액이 걸린 결정의 근거 · ⓓ 근거 문장이 없는 기록 · ⓔ 없으면 미룬 결정·규칙 적용 제안. 각 항목에 `근거: 12.14 15:21 ⭐ 메모 — 결정은 남았지만 규칙으로는 아직 안 남았습니다` 처럼 출처를 붙인다. 체크 상태는 `showcase.rep.done.v1` 에 **날짜별**로 저장(새로고침 유지, 오래된 날짜는 14일까지만).
- **③ 내 PRO 분신에 학습 반영**: 확정 규칙 + 결정을 한 덩어리 글로 만들어 클립보드에 넣고 `pro.aidodo.kr/?from=showcase&cases=&ppr=&name=&field=&know=…&learn=1` 을 연다. **탭은 클릭 안에서 바로 연다**(복사를 기다렸다 `window.open` 하면 팝업 차단). 상태 줄 = `오늘 17:02 반영함 · 규칙 2건 · 결정 2건`, 다시 누르면 `다시 복사하고 PRO 열기`. PRO 쪽은 `know` 한 줄을 분신 노하우 칸에 채우고 “자동 동기화는 준비 중”이라고 이미 밝히고 있어, 여기서도 **복사→붙여넣기**까지만 사실대로 적었다(숨은 API 전송 없음).
- **기존 빈도 통계**: `한 줄 정리`(태그 몇 건) 섹션은 없애고 `자주 드러난 기준` 칩만 **참고** 항목으로 카드 아래로 내렸다(`.rep-sec.is-quiet`) — 대표님이 지적한 “얻는 게 없다”의 본체를 걷어낸 것.
- **5개국어**: `i18n.js` `DYN_ADD6` 에 **rep* 60키 × ko/en/vi/ja/zh** 추가(DYN·DICT 동시 반영). 숫자·시간 표기(`{h}시간 {m}분`)와 `Lv.` 표기는 언어별로 맞췄다.
- **결정 문장 다듬기**: `이영도 의장 확정: …` 같은 발화자 표지를 떼고, **첫 문장에서 끊어** 1~2줄로 읽히게 했다(`pro.aidodo.kr` 같은 점은 문장 끝으로 보지 않음). 표지가 없는 테스트 메모는 결정으로 세지 않는다.
- **자산**: `styles.css`·`i18n.js`·`app.js` `?v=20261214rep2`, `sw.js` `showcase-shell-v2026-12-14rep2`.
- **검증(로컬 `tools/verify_report_local.py` 신규 · 116/116)**: 계정과 같은 구조(메모 6 + PPR 규칙 2 · ⭐ 2 · 피클 3)의 **가상 8행**을 목 응답으로 넣고 — 머리글 `8건 (기록 6 · 규칙 2 · 피클 3)`, 지수 `Lv.2 · 61점`(파이썬으로 같은 식 재계산 대조), `1시간 10분`·`규칙 2건`·`22%`, 6개월/1년 수치, 성장 배지, ① 결정 문장 2건/표지 없는 테스트 메모 제외, ② 체크 2개 토글→`완료 1/2`→새로고침 유지, ③ 클립보드에 확정 규칙·결정·꼬리말 + `pro.aidodo.kr?from=showcase&learn=1`, 5개국어 × 390/1440 **가로 넘침 0 · 콘솔 에러 0 · 번역 키 누출 0**, 새 메모 저장 시 리포트 즉시 갱신, 360px 넘침 0, 기록 0건 빈 상태 유지. 기존 회귀 — `verify_memo_local` 138 · `verify_sync_local` 45 · `verify_judge_local` 211 · `verify_ai_local` 299 통과.
- **검증(라이브 `tools/verify_report_live.py` 신규 · 16/16)**: `https://showcase.aidodo.kr/?lang=ko#digest` 에서 배포 자산이 같은 리포트를 그림(390·1440), 게스트는 빈 상태 카드. 캡처 `screenshots/report-2026-12-14/{report-{ko,en,vi,ja,zh}-{390,1440},report-checked-390,report-pro-390,live-report-390,live-report-1440,live-report-guest-390}.png`.
- **앱 번들**: `work/mobile-apps/showcase` 에서 `python3 ../scripts/sync_web_py.py`(webCommit `b24c3d7` · 22 files · 0.8 MB) — `www/index.html` `?v=20261214rep2`, `www/sw.js` `showcase-shell-v2026-12-14rep2`, `www/version.json` webCommit `b24c3d7`. APK 재빌드는 하지 않았다 → 앱에 반영하려면 Actions 재빌드·설치 필요.
- **히스토리 정리(대표님 지시 ② · force-push)**: 검증용 고정 데이터에 계정 메모 원문이 들어간 채 공개 저장소에 올라간 것을 확인해, 파일을 지운 뒤 `git filter-branch --index-filter "git rm --cached --ignore-unmatch tools/_report_rows.json" -- 1863617..HEAD` 로 **그 파일이 있던 커밋 4개만** 다시 썼다(다른 커밋·파일 내용은 그대로 — 트리 diff 0). 정리 후 `git log --all --full-history -- tools/_report_rows.json` 결과 **빈 값**, 원격 `main` = `b24c3d7`(force-with-lease). 남은 한계: GitHub 은 끊어진 옛 커밋 객체를 곧바로 지우지 않아 **옛 SHA(`54e4d53` 등)로 Git Data API 의 blob 이 아직 열람될 수 있다**(raw·contents 는 404). 완전 삭제는 GitHub Support 의 gc 요청 또는 저장소 재생성이 필요.
- **알려진 것(정직)**: `tools/verify_feed_local.py`·`verify_feed_live.py`·`verify_req3_local.py` 는 **이번 변경 전에도 실패**하던 오래된 도구다(피드·리포트가 `#cases`/`#digest` 화면으로 옮겨졌는데 메모 화면 기준으로 클릭, `.lang-btn` 셀렉터 소멸). 리포트 문구 단언만 새 구조(`2건 (기록 2`)로 맞춰 두었다.

## 2026-12-14 — 3종 앱 APK v1.0.4 교체: 삼성 키보드 한글 조합(captureInput=false) · 웹 자산 최신 반영 (커밋 `307793c` · build run 49252881193)

- **지시**: “3종 안드로이드 앱(Showcase, KAMF, PRO)의 `v1.0.4` 일괄 APK 재빌드 및 배포” — ① 최신 웹 자산 동기화 ② `captureInput: false` 한글 조합 수정 · 버전 1.0.4 ③ 빌드 후 `apk/` 갱신 · 라이브 200 OK.
- **설정·버전(mobile-apps `f4b2bdc`)**: 3종 `capacitor.config.json` — `android.captureInput` `true`→`false`(Capacitor 가 실제로 읽는 스위치) + `plugins.Keyboard.captureInput: false` 명시. `capacitor.live.config.json` 도 동일. 버전 `1.0.4` / `versionCode 4` — `app.config.json` · `package.json` · `native/android/app/mobile-release.gradle` 3곳 일치(CI 는 gradle 기본값 사용). `scripts/verify.mjs` 에 `captureInput=false` 회귀 점검 추가 — 3종 `verify.mjs` all checks passed, v1.0.3 의 `Keyboard.resizeOnFullScreen` 미사용 · `MainActivity.applyInsetsMargins()`(IME 인셋) · Showcase `MODIFY_AUDIO_SETTINGS` 유지 확인.
- **웹 번들**: kamf `e351446`(61 files · 5.2 MB, `data/` 는 원격) · pro `473e5ce`(25 files · 15.4 MB) · showcase `38e7aa7`(22 files · 0.8 MB). 번들-소스 diff 는 KAMF `data/` → `https://kamf.aidodo.kr/data/` 치환분만. 포함 확인 — KAMF `GEO · AI 검색 실측` · `정문 3단(🏪 동네 매장 · 🏢 기업 · 🏛 지자체·공공)` · `AI-to-AI` TRACE 자동 기록 수신, PRO `위인 10인` · `🪪 판크 실제 명함` · 아마추어/가족/반려동물 설문 · `500원` 통합 크레딧, Showcase `AI 상황 정리` · 원클릭 복사 · ⭐ 중요 핀 · `피클` AI 비서 연결.
- **빌드**: Actions `Android — APK / AAB` run **49252881193**(`app=all` · `variant=debug-apk`) — build(showcase·kamf·pro) 3잡 success. CI 가 쓴 웹 커밋은 위 3개와 동일(산출물 `www/version.json`). 산출 APK 바이너리 매니페스트 파싱 결과 **3종 모두 `versionCode=4` · `versionName=1.0.4`**, APK 내 `assets/capacitor.config.json` 도 `captureInput=false`, Showcase 매니페스트에 `MODIFY_AUDIO_SETTINGS` 존재.
- **APK 교체**: `apk/` 1.0.3 3종을 1.0.4 로 교체(git rename) — SHOWCASE `AIDODO-showcase-1.0.4-debug.apk` 8,145,210B · SHA-256 `766887e4…44b9cce` / KAMF `AIDODO-kamf-1.0.4-debug.apk` 12,106,463B · `88043b5f…38bb2a` / PRO `AIDODO-pro-1.0.4-debug.apk` 22,867,222B · `9f3e7b6b…ede408`. `apk/index.html` — 버전·용량(7.8/11.5/21.8 MB)·다운로드 링크·SHA-256·`v1.0.4 이번 빌드에서 달라진 점` 갱신(이전 1.0.3 문구 잔존 0).
- **검증(라이브 `tools/verify_apk_live.py` · 13/13)**: `/apk` → `/apk/` 200 · noindex,nofollow · 390/1440 버튼 3개·`download` 속성·가로 넘침 0·콘솔 에러 0 · **실제 클릭 다운로드** `AIDODO-showcase-1.0.4-debug.apk` **8,145,210B**(서버 Content-Length 일치). `curl`: 3종 APK **200 · `application/vnd.android.package-archive`** · 받은 파일 SHA-256 이 페이지 표기와 **정확히 일치**, 1.0.3 URL 은 404(교체 완료). 도구는 버전에 묶이지 않게 기대 파일·용량을 `apk/`·서버에서 읽도록 고쳤다.
- **스크린샷**: `screenshots/apk-v1.0.4-2026-12-14/live-apk-390.png` · `live-apk-1440.png`.
- **정직성(중요)**: 이번 산출물은 **debug APK**(내부 테스트용, v1.0.3 과 서명 키가 달라 기존 앱 삭제 후 설치). `captureInput=false` 는 **설정·번들·APK 반영까지 확인**했고, 삼성 키보드 한글 조합이 실제로 유지되는지는 **기기에 설치해 확인**해야 한다. release AAB(스토어용)는 이번에 만들지 않았다.

## 2026-12-14 — AI 비서(피클) 연결: 서랍 메뉴 · 연결 시트 · 연동 테스트 · CLI (자산 `?v=20261214ai1`)

- **지시**: 서랍 메뉴(`☰`) 스크린샷(13677)과 함께 **“Ai비서 연결하기 넣어줘”**. 이어서 — “AI 비서를 피클만 쓰면 좋겠는데, 뮤즈나 챗GPT나 클로드나 제미나이나 다 같이 공동으로 쓸 수 있게끔 네가 넣어줘. **피클이 가장 앞에서 해주고, 나머지는 조금 조그마하게 글씨로 표기**를 해야죠.”
- **서랍 메뉴**(`index.html` `#aiAssistantBtn`) — `기록` 섹션의 첫 항목으로 `🥒 AI 비서 연결하기` / `피클 등 내 AI 비서와 대화한 중요 메모를 자동으로 쇼케이스에 기록하고 동기화합니다`. 초록 테두리(`.dnav.is-ai`)로만 살짝 앞세우고, 열면 `#aiAssistantModal` 연결 시트가 뜬다. `.dnav` 클릭 핸들러는 `data-ai-open` 이면 시트를 열고 화면(view) 전환은 하지 않는다.
- **연결 시트**(`#aiAssistantModal` · `#aiaSheet`, `.day-modal`/`.dm-sheet` 규격 재사용) — ① **주인공 카드 = 🥒 피클 Pickle + `기본 연동` 뱃지**, 상태 줄(`● 실시간 연동 중` / `○ 연결 대기 — 로그인하면 바로 연동됩니다`)과 계정 이메일(`/v1/account/session` 의 `user.email` 을 `syncState.email` 로 보관). ② 사용 예시 3칩(회의 내용 저장·핀 요약·할 일 목록) — 누르면 클립보드로 복사. ③ `[피클 연동 테스트 · 메모 1건 기록]` — **실제 저장**(`addAssistantMemo` → `pushMemo`), 결과 카드(`방금 기록`·시각·문장·`내 계정에 동기화`/`이 기기에 저장`·`[목록에서 보기]`)와 토스트. ④ **함께 쓰는 AI** — `Meta Muse · ChatGPT · Claude · Gemini` 를 11px 작은 글씨 한 줄로만 표기하고, 접이식 안내에 **MCP 주소 `https://api.aidodo.kr/mcp` · 위임 토큰 `Authorization: Bearer dt_…` · CLI 한 줄** 복사 버튼.
- **테스트 문장·5개국어**: `aiaTestLine` — ko `[피클 연동 테스트] AI 비서와 쇼케이스가 정상 연결되었습니다.` / en `[Pickle link test] Your AI assistant is connected to Showcase.` / vi `[Kiểm tra liên kết Pickle] …` / ja `[Pickle 接続テスト] …` / zh `[Pickle 连接测试] …`. `i18n.js` `AIA` 블록(32키 × ko/en/vi/ja/zh)을 `DICT`(정적 HTML)와 `DYN`(런타임 상태·결과·토스트)에 함께 넣었다.
- **피클 ↔ 쇼케이스 CLI**: `/workspace/scripts/showcase-memo.mjs`(`add`·`list`·`test`·`rm`·`whoami`) + 래퍼 `/workspace/scripts/showcase-memo`(node 가 PATH 에 없어 `/workspace/tools/node22/bin/node` 를 찾아 실행). `showcase_entries` 에 그 계정(`member_id`) 행을 직접 upsert(`on_conflict=member_id,local_id`, `source='ai-assistant'`, `meta.via='pickle'`)하고, 삭제는 웹앱과 같은 소프트 삭제. 설정 `/workspace/scripts/.showcase-memo.json`(0600, member_id·email 만 — 키는 환경변수 `SUPABASE_SERVICE_ROLE_KEY`). 웹앱이 15초마다 `updated_at` 변경분을 당겨 가므로 CLI 기록이 곧바로 목록에 뜬다. 앱도 `entryPayload` 에 `meta.via` 를 실어 보내고 `applyPull` 이 `via` 를 되읽는다.
- **실제 기록 확인**: `showcase-memo test` → 대표님 계정(bitcard1@gmail.com · `ee08565e-…`)에 localId `ai-1797233921960-tfsh`, 2026-12-14 14:38 1건 기록, `list` 로 회수 확인.
- **정직성(중요)**: `https://api.aidodo.kr/mcp` 는 살아 있지만 **쇼케이스 메모 쓰기 도구가 없다**(조회 9종). 위임 토큰 `dt_` 스코프도 `kamf:book`·`b2b:rfq`·`bpo:submit` 뿐이라 dt_ 로는 쇼케이스에 쓸 수 없다. 그래서 화면 문구는 “MCP 주소·위임 토큰은 연결 통로, **실제 기록은 CLI 한 줄**(내 컴퓨터에서 도는 AI도 동일)”로 사실에 맞게 썼고, MCP 안내는 접이식 안쪽에만 두었다. MCP 쓰기 도구·`showcase:memo` 스코프 추가는 백엔드(b2b-aidodo-api) 배포가 필요한 다음 단계.
- **자산**: `styles.css`·`app.js`·`i18n.js` `?v=20261214ai1`, `sw.js` `showcase-shell-v2026-12-14ai1`. `body.day-modal-open [data-aidodo-cs]{display:none}` — 시트가 열린 동안 고객센터 버튼이 시트를 가리지 않게.
- **검증(로컬 `tools/verify_ai_local.py` 신규 · 297/297)**: 5개국어 × 390/1440 — 서랍 항목 제목·설명·🥒, 클릭 시 시트 오픈, 피클 카드·기본 연동 뱃지, 예시 칩 3개(💬), 함께 쓰는 AI 4종이 **작은 글씨(11.4px) < 피클(15px)**, 테스트 메모 1건 저장(localStorage 0→1, `via=pickle`, 문장 일치), 결과 카드 ✓·토스트, `[목록에서 보기]` → 메모 화면·목록 노출, 새로고침 유지, MCP 주소 클립보드 실제 값, Esc 닫기, 가로 넘침 0(페이지·시트 내부), 콘솔 에러 0(로컬 http→api 세션 probe CORS 잡음만 제외). 로그인 목 응답(`/v1/account/session`·`/v1/showcase/entries` 가로채기)으로 `실시간 연동 중`·`bitcard1@gmail.com`·`내 계정에 동기화`·서버 전송 `meta.via=pickle` 까지 확인.
- **검증(라이브 `BASE=https://showcase.aidodo.kr/` 같은 도구 · 299/299)**: 커밋 `0934af0` 푸시 후 라이브 `index.html` 이 `?v=20261214ai1`(styles·app·i18n 3곳)·`aiAssistantBtn` 을 가리킴(curl). 5개국어 × 390/1440 전 항목 통과 + 로그인 목 응답에서 **CLI(피클)가 계정에 남긴 기록(`source=ai-assistant`, `meta.via=pickle`)이 목록으로 당겨져 오는 것**까지 확인. 라이브 캡처 `screenshots/ai-assistant-2026-12-14/live-{drawer,panel,test,guide}-{ko,en,vi,ja,zh}-{390,1440}.png`.
- **앱(APK)**: `work/mobile-apps/showcase` 에서 `node ../scripts/sync-web.mjs`(webCommit `0934af0` · 22 files · 0.8 MB, `verify.mjs` all checks passed) — `www/index.html` 이 `?v=20261214ai1`, `www/sw.js` 캐시 `showcase-shell-v2026-12-14ai1`. 동기화 기록은 mobile-apps `docs/sync-log.md`(커밋 `05d1bf1`). APK 재빌드는 지시대로 하지 않았다 → 반영에는 Actions `Android — APK / AAB` 재빌드·설치 필요.
- **남은 일**: (선택) MCP 쇼케이스 쓰기 도구·`showcase:memo` 위임 스코프 — 백엔드(b2b-aidodo-api) 배포 필요.

## 2026-12-14 — 실전 업무 메모 개편: AI 상황 정리 · 원클릭 복사 · ⭐ 중요 핀 · 자동 판단 6단계 · PRO 연계 (커밋 03bae51·750a9a9·a0a03fd · 자산 `?v=20261214memo3`)

- **지시**: “메모는 판단할 필요까지는 없잖아. 아니면 상황을 정리해주든지” · “중요한 걸 잠깐 보관했다가 내부 메모에 갖다 쓰게” · “판단 6단계도 니가 정리해주면 좋고” · “PRO로 연계되면 큰 자산이 되겠어” · “작업해줘”.
- **첫 화면 = AI 상황 정리**: 결과 카드(`resultHTML`)의 중심을 취조형 추가 질문에서 **`sumHTML()`** 로 바꿨다 — **상황**(시간·기초정보 맥락) · **핵심 내용**(AI `summary` 또는 쓴 문장 1~2줄, 180자) · **할 일/후속**(AI `next` 배열 또는 문장에서 읽은 남은 일, 없으면 줄 자체를 숨김). 상황·핵심·할 일·정리본은 AI(Gemini)가 주고, 분석이 없거나 실패하면 브라우저 로컬 분석기가 같은 3줄을 만든다(`sumOf`). AI가 상황에 핵심 문장을 그대로 되풀이하면 시간 줄로 대체(중복 제거).
- **원클릭 복사**: 정리 카드 바로 아래 `[정리본 복사]`·`[원문 복사]`, 목록 펼친 항목에 `[복사]`. `navigator.clipboard.writeText` + `textarea/execCommand` 폴백(`copyText`), 성공·실패 토스트 5개국어. 정리본은 `AI 상황 정리 / · 상황: … / · 핵심 내용: … / · 할 일: … / — showcase.aidodo.kr` 형태.
- **⭐ 중요 보관(핀)**: 결과 카드·목록 항목에서 토글(`m.pinned`). 핀한 메모는 목록 최상단 정렬 + 상단 `⭐ 중요 메모` 필터 칩(건수 표시), 새로고침·재실행 후에도 유지. 서버에는 `POST /v1/showcase/entries`·`PATCH /v1/showcase/entries/:id` 의 `meta.pinned` 로 실려 계정 동기화되고(켤 때·풀 때 모두 실어 보내 다른 기기가 풀린 것도 따른다), `applyPull` 이 다른 기기의 핀 상태를 따른다(서버가 모르는 옛 행은 이 기기 값 유지).
- **자동 판단 6단계 & PPR 자산(접이식)**: 사용자가 답하지 않아도 6칸과 PPR 초안을 AI/로컬 분석기가 채워 두고, 기본은 `[🧠 AI 판단 6단계 · PPR 자산 보기]` 로 접혀 있다(`foldHTML`, `foldRec` 로 같은 기록이면 펼친 상태 유지). 펼치면 6칸 + **자동 완성 PPR 초안** + `[PPR로 확정]`(메모에 기준이 있으면 한 번에 확정, 없으면 지어내지 않고 `pprNeedBasis` 로 한 줄 답을 청함) + 기존 `#jawInput` 질문·`[직접 수정]` 흐름 그대로.
- **🚀 PRO 연계**: 접이식 하단에 `[🚀 PRO 분신에 자산으로 연결]` — 기존 `proHref()` 파라미터(`from=showcase&cases=&ppr=&name=&field=&know=`)를 그대로 써서 `pro.aidodo.kr` 분신·서랍 등록으로 이어진다.
- **한글 조합 유지**: `patchResultCard` 는 접힘 상태(`.jfold-body[hidden]`)를 건드리지 않고 `.sumcard`·`.jgrid`·`.pprd`·`.probox` 안쪽만 갈아 끼운다. 복사·핀·접기 버튼은 `resultEl` 위임 리스너(`bindResultActions`)라 카드가 다시 그려져도 살아 있다. AI 분석이 늦게 도착해도 `#jawInput` 노드·값·커서·조합이 유지된다.
- **5개국어**: `i18n.js` `DYN_ADD9`(45키 × ko/en/vi/ja/zh — 상황 정리·복사·핀·접이식·PPR 초안·PRO), 카드 머리 `judgeWho` 를 “AI 메모 정리 / AI memo note / Ghi chú AI / AIメモ整理 / AI 备忘整理” 로 바로잡았다.
- **문서**: `llms.txt` 요약 1)·2)·2-1)·화면 구조·last-updated(2026-12-14) 갱신 — 첫 화면이 상황 정리 3줄과 복사·핀이고 판단 6단계는 접힌 선택 영역임을 명시.
- **자산**: `styles.css`·`i18n.js`·`app.js` `?v=20261214memo3`, `sw.js` `showcase-shell-v2026-12-14memo3`(SHELL 동일 쿼리). 12-14 사이 `memo`→`memo2`(상황 중복 제거·머리 라벨)→`memo3`(핀 상태 상시 전송)로 두 번 더 올렸다.
- **검증(로컬 `tools/verify_memo_local.py` 신규 · 137/137)**: 5개국어 첫 화면 제목·상황/핵심 줄·복사/핀 버튼·기본 접힘 → 펼치면 6칸·PPR 초안·PRO 링크, 실제 클립보드 내용(정리본·원문·목록 항목), 할 일 줄 5개국어(지난 일만 있으면 숨김), 핀 정렬·필터·새로고침 유지·회원 `PATCH meta.pinned=1`, AI 지연 도착에도 `#jawInput` 노드 동일·값·포커스 유지(CDP `Input.imeSetComposition` 조합 → “매출”), AI 도착 후에도 펼침 유지, PPR 초안 확정(기준 있는 메모=1건·없는 메모=0건+안내), PRO 파라미터 `cases=2&ppr=1&know=…`, 390/1440 넘침 0·콘솔 에러 0.
- **검증(라이브 `tools/verify_memo_live.py` 신규 · 15/15)**: 배포본 `?v=20261214memo3`·`showcase-shell-v2026-12-14memo3`, **실제 Gemini 분석**(출처 칩 `AI 분석 · Gemini`, 상황/핵심/할 일 3줄), 접힘→6칸·PPR 초안·PRO 링크, https 클립보드 복사, 핀 새로고침 유지, 390 넘침 0·콘솔 에러 0. `BASE=라이브` 로 `verify_memo_local.py` **137/137** 도 통과.
- **회귀**: `verify_judge_local.py` **211/211** · `verify_jaw_ime_local.py` **49/49** · `verify_sync_local.py` **45/45**. 세 도구는 판단 6단계가 기본 접힘이 된 만큼 `open_fold()` 헬퍼(카드의 `[data-jfold]` 를 눌러 펼침)를 넣어 갱신했고, `verify_sync_local.py` 의 “카드 첫 칸 즉시 표시”는 접힌 `.jgrid` 의 textContent 로 확인하도록 바꿨다(6칸은 저장 즉시 채워진다). `verify_day_modal.py` 72/74 — 실패 2건은 로컬 http→`api.aidodo.kr` 세션 probe CORS 로 알려진 로컬 전용. `verify_req3_local.py` 는 `.lang-btn[data-lang=…]` 셀렉터가 사라진 12-13 이전부터의 실패(HEAD `5c9b6ef` 에서 동일).
- **앱(APK)**: `work/mobile-apps/showcase` 에서 `node ../scripts/sync-web.mjs`(webCommit `a0a03fd` · 22 files · 0.8 MB, `verify.mjs` all checks passed) — `www/index.html` 이 `?v=20261214memo3`, `www/sw.js` 캐시 `showcase-shell-v2026-12-14memo3`. 동기화 기록은 mobile-apps `docs/sync-log.md`(커밋 `cc4cae0`). APK 재빌드는 지시대로 하지 않았다 → 반영에는 Actions `Android — APK / AAB` 재빌드·설치 필요.
- **남은 일**: 대표님이 말한 **피클 ↔ 쇼케이스 실시간 메모 연동**(“피클하고 연동되면 좋겠다. 판크처럼”)은 이번 지시 범위(상황 정리·복사·핀·자동 판단 6단계·PRO 연계) 밖이라 넣지 않았다 — 다음 단계 후보.
- **스크린샷**: `screenshots/memo-2026-12-14/` — `a-card-{ko,en,vi,ja,zh}-1440.png` · `b-copy-1440.png` · `d-pin-filter-1440.png` · `e-ai-open-390.png` · `f-390-closed.png` · `f-390-open.png` · `g-390.png` · `live-ai-390.png`.

## 2026-12-14 — 답 입력창 한글 조합 유지(입력 중 DOM 분리 금지) · 공개 AI 분석 기본 · 메모에 맞는 추가 질문 (커밋 579e5f4 · 자산 `?v=20261214ime`)

- **제보**: 판단 6단계 아래 「AI 추가 질문」 입력창(`#jawInput`)에 한글을 치는 도중 글자가 끊기고 커서가 처음으로 돌아감. 대표님 지시 — “판단 6단계 질문을 그 내용에 맞게 물어봐야지, 엉뚱한 것들을 물어보니까.”
- **원인(한글 조합)**: 직전 `renderResult()` 는 같은 기록을 다시 그릴 때도 `resultEl.innerHTML = resultHTML(rec)` 로 카드를 통째로 다시 그린 뒤 `#jawForm` 노드를 되돌려 끼웠다. innerHTML 대입 순간 폼이 DOM 에서 떨어지고, 다시 붙는 순간 안드로이드 IME 의 조합·포커스·커서가 초기화된다. AI 분석이 늦게 도착하거나 다른 탭·기기가 저장하면(`storage`·15초 pull) 타이핑 중에도 이 경로가 실행됐다.
- **수정**: `patchResultCard(rec)` 신설 — 같은 기록을 다시 그릴 때 `#jaw` 노드는 **DOM 에서 떼지 않고**, 형제(`.rcard-head` `.rmeta` `.jgrid` `.jai` `.rday`/`.rthumbs` `.rtags` `.rdoor` `.rfoot`)만 제자리에서 갱신한다. 조합 중(`compositionstart`)에는 다시 그리기를 보류(`jawPendingRec`)하고 `compositionend`/`blur` 뒤 1회 반영한다. `bindJaw()` 는 노드당 1회만 바인딩(`__jawBound`·`__pprEditBound`·`__aiOptBound`)해 패치가 반복돼도 제출·토글이 중복 실행되지 않는다. 입력창이 사라지는 전환(답 저장)만 통째로 다시 그린다.
- **공개 AI 분석 기본**: `ANALYZE_PUBLIC = window.AIDODO_ANALYZE_PUBLIC !== false`. 비로그인·첫 설치 기기에서도 `POST /v1/showcase/analyze`(Gemini 2.5 Flash)가 먼저 돌아, 메모를 읽고 그 상황에 맞는 `follow_up_question` 을 받는다. 카드에서 「브라우저에서만 분석」을 고르면 `canAnalyzeRemote()` 가 서버 호출을 하지 않는다(이전에는 공개 분석이 켜지면 끄기 버튼이 무효였다).
- **로컬 질문 맞춤**: `localAnalysis()` 의 `qGeneric` 일변도 제거 — 주제 낱말(`topicWord`: 카페·식사 / 구매·결제 / 여행·이동 / 업무·회의 / 가족·안부 / 건강·몸 상태 / 반려동물 / 매출·수익 / 기록·정리 / 일정·준비, 새 낱말 규칙 `JCUE.cafe`·`buy`·`travel`) → 행동 문장 → 상황 문장 순으로 골라 `qContext` · `qContextAct` · `qContextSit` 로 묻는다(5개국어). 예: “카페·식사 — 이 판단에서 가장 중요하게 본 기준은 무엇이었나요?”
- **안내 문구 정정(사실 일치)**: 공개 분석이 기본이 되어 미로그인 문장도 분석 서버로 가므로, `memoNote` · `drawerNote`(미로그인) · `wearHonest4` · `llms.txt` 정직성 항목의 “서버로 보내지 않습니다”를 “이 브라우저에 저장되고 판단 카드 분석에만 쓰이며 계정에는 저장되지 않습니다 / 원치 않으면 카드에서 「브라우저에서만 분석」”으로 바로잡았다(5개국어, `i18n.js` `DYN_ADD8`).
- **자산**: `app.js`·`i18n.js` `?v=20261214ime`, `sw.js` `showcase-shell-v2026-12-14ime`(SHELL 동일 쿼리).
- **검증(로컬 `tools/verify_jaw_ime_local.py` 신규 · 49/49)**: AI 응답 도착·`storage`(다른 탭) 다시 그리기에서 `#jaw`·`#jawInput` **노드 동일**, `activeElement=jawInput`, 값·커서 유지, 6칸은 AI 문장으로 실제 갱신. CDP `Input.imeSetComposition` 으로 조합을 시작한 채 다시 그려도 `compositionend` 0회(끊기지 않음) → 조합을 이어 `한글` 입력 완료. 제출 시 PPR 1건(리스너 중복 없음). 미로그인 안내 문구 5개국어 사실 확인. 질문 맞춤 — ko 4종·en 2종·vi 1종 메모에서 기계적 질문 0건, 메모 낱말 포함.
- **검증(라이브 `tools/verify_judge_live.py` 47/47 · `verify_jaw_ime_local.py` BASE=라이브 49/49)**: 배포본이 `?v=20261214ime`·`showcase-shell-v2026-12-14ime` 를 가리킴(curl). 미로그인 5개국어에서 analyze 호출 1건 + `AI 분석 · Gemini` 칩, 질문이 Gemini 가 쓴 내용 맞춤 문장(ko “당시 매출이 줄어들 것을 알면서도 예약 고객을 먼저 챙긴 이유가 무엇이었나요?”), 「브라우저에서만 분석」 → 로컬 칩(전송 없음), 다시 켜면 재호출·AI 칩.
- **회귀**: `verify_judge_local.py` **211/211**(기대값을 새 정책으로 갱신 — 미로그인 analyze 0건 → 시도 1건, AI 토글 방향 반전). `verify_sync_local.py` **45/45**. `verify_judge_live.py` 는 PPR 목록·PRO CTA 가 ☰ 「오늘의 정리」(`#digest`) 화면으로 옮겨진 12-14 레이아웃에 맞춰 그 화면으로 이동하는 2줄만 보정(그 전에도 같은 곳에서 실패). `verify_feed_local.py` 는 **12-14 레이아웃 변경 전부터** 실패(`.fchip` 이 `#cases` 화면으로 이동, HEAD 24f8d77 에서도 동일) — 이번 변경과 무관.
- **앱(APK)**: `work/mobile-apps/showcase`·`kamf` 에서 `node ../scripts/sync-web.mjs` 실행(showcase webCommit 579e5f4 · 22 files, kamf b73b2b3 · 61 files, `scripts/verify.mjs` 통과). `*/www/` 는 `.gitignore` 대상이라 커밋하지 않고, 동기화 기록은 mobile-apps `docs/sync-log.md`(커밋 6c11081)에 남겼다. APK 재빌드는 지시대로 하지 않았다 → 반영에는 Actions `Android — APK / AAB` 재빌드·설치 필요.
- **스크린샷**: `screenshots/jaw-ime/a-ai-arrives-390.png` · `e-question-ko.png` · `e-question-en.png` · `e-question-vi.png`, `screenshots/judge-local/*`.

## 2026-12-14 — 저장 즉시 반영 · 자동 동기화(탭 복귀·15초·탭 간) · 음성 전사 폴백 (커밋 5046cf3 · 자산 `?v=20261214sync`)

- **제보**: ① 글을 써도 목록에 바로 안 뜨고 한참 뒤에야 보임 ② 기기·창 간 동기화 안 됨 ③ 마이크로 입력이 안 됨 ④ 판단 6단계·추가 질문 입력도 몇 초 늦고 입력이 끊김.
- **즉시 반영**: `submitMemo()` 의 인위적 `setTimeout(..., 640)` 을 없애고, 저장 즉시 `memos.unshift` → `saveMemos()` → `renderList()` → `renderMyNote()` → `renderResult(rec)` 를 실행한다. 6칸 카드는 로컬 분석으로 그 자리에서 뜨고, Gemini 분석은 뒤에서 돌다가 도착하면 `renderResult` 로 카드·출처 칩만 갱신한다(로컬 실측 29~133ms).
- **세션 확인 전 기록**: 세션 probe 결과를 `sessionKnown` 으로 구분한다. 확인 전에 쓴 메모·PPR 답은 `queueOp(..., hold)` 로 큐에 담아 **로그인으로 확인되는 즉시**(`startSync` → `flushQueue`) 서버로 올라가고, **진짜 미로그인으로 확인되면** `dropHeldOps()` 로 큐에서 빼 이 기기에만 남긴다.
- **자동 동기화**: `visibilitychange`·`window.focus` 복귀 시 3초 쿨다운으로 `flushQueue()+pull(0)`, 탭이 보이는 동안 **15초마다** 가벼운 pull(회원만), 같은 브라우저의 다른 탭 저장은 `storage` 이벤트로 즉시 다시 읽어 렌더한다(메모·기초정보·PPR·지갑). `applyPull` 변경 시 상태줄(`refreshSyncBar`)·달력(`renderCal`, 달력 화면일 때)까지 갱신. `startSync` 의 `syncing` 잠금은 20초가 지나면 풀리게 해 끊긴 요청이 동기화를 영구히 막지 않게 했다.
- **판단 6단계·추가 질문 입력**: `renderResult()` 가 같은 기록을 다시 그릴 때 `#jawInput` 에 포커스가 있으면 **기존 폼 노드를 그대로 옮겨** 입력값·커서·모바일 키보드가 유지되게 했다(AI 응답이 1.4초 뒤 도착해도 포커스·커서 3→3 유지 확인). PPR 답 저장은 즉시 `renderPprList()`·`renderResult()`·`renderReport()` 에 반영하고 `pushPpr()` 를 바로 호출하며, 다른 기기에서 온 PPR 규칙도 `applyPull` 에서 즉시 목록·카드에 반영한다.
- **음성 입력 폴백**: `SpeechRecognition` 이 없거나 이 기기에서 실패(`not-allowed`·`network`·`audio-capture` 등)하면 `MediaRecorder` 로 녹음(최대 60초, `#voiceBtn.is-rec`) → `FileReader` data URL → `POST ${API}/v1/showcase/transcribe` `{ audio, lang }` → `{ ok, text }` 의 `text` 를 메모창에 이어 붙인다. `text` 가 비면 `voiceNoSpeech`, 실패(400/413/429/5xx)면 `voiceFail`, 마이크 권한 거부(`NotAllowedError`)면 `voiceMicDenied`, `getUserMedia`/`MediaRecorder` 자체가 없을 때만 `voiceUnsupported`. 문구는 5개국어(`i18n.js` `DYN_ADD7` — `voiceRec`·`voiceTranscribing`·`voiceFail`·`voiceMicDenied`·`voiceDone`).
- **자산**: `app.js`·`i18n.js` `?v=20261214sync`, `sw.js` `showcase-shell-v2026-12-14sync`(SHELL 도 같은 쿼리로 정리).
- **검증(로컬 `tools/verify_sync_local.py` 신규 · 45/45)**: 저장→목록 43ms(미로그인)/29ms(회원), `.rthinking` 없음, 6칸 즉시, 회원 저장 직후 POST·본문 일치, 세션 확인 전 저장→확인 직후 전송·큐 비움, 게스트 확인 시 큐 제거·로컬 유지, 두 탭 storage 즉시 반영, focus 복귀 21ms 반영·연속 focus 요청 0(3초 쿨다운), 15초 주기 pull 14.2초 반영, AI 1.4초 지연에도 `#jawInput` 포커스/값/커서 유지·카드 AI 갱신, PPR 답 저장 2ms 반영·`meta.ppr` 전송, 다른 기기 PPR pull 반영, SR 없이 녹음→전사→메모 반영(`data:audio/webm` · `lang`), 마이크 없음 안내, 390·1440 넘침 0·콘솔 에러 0.
- **검증(라이브 `tools/verify_sync_live.py` 신규 · 27/27)**: 배포 index 가 `?v=20261214sync` 를 가리키고 `sw.js` 캐시가 `showcase-shell-v2026-12-14sync`, 실서버 저장→목록 **40ms**, 6칸 카드·대기 애니메이션 없음, 두 탭(390) 즉시 반영, 회원(모의) 저장 직후 POST·focus 복귀 반영, AI 지연에도 입력창 유지, **실서버 `POST /v1/showcase/transcribe` 200**(`model: gemini-2.5-flash`, `bytes: 15550`, `text: "안녕."` — 합성음 입력), 390 넘침 0.
- **회귀**: `tools/verify_judge_local.py` **210/210**(PPR 목록이 ☰ '오늘의 정리'(#digest) 화면으로 옮겨진 12-14 레이아웃에 맞춰 삭제·PRO 구간에서 그 화면으로 이동하는 2줄만 보정). `tools/verify_feed_local.py` 는 **12-14 레이아웃 변경 전부터** 실패한다(사례 칩이 #cases 화면으로 이동 — HEAD 24f8d77 에서도 같은 `line 130` 에서 실패, 이번 변경과 무관) → 피드 테스트는 화면 이동을 반영해 갱신 필요.
- **앱(APK) 준비**: `work/mobile-apps/showcase` 에서 `node ../scripts/sync-web.mjs` 실행 → `www/assets/app.js`·`www/sw.js` 가 웹 소스와 동일(webCommit 5046cf3, version.json 기록). 설치된 앱은 번들된 옛 www 를 쓰므로 **APK 재빌드·설치가 필요**(mobile-apps 저장소 Actions `Android — APK / AAB` 를 `app=showcase` 로 실행).
- **스크린샷**: `screenshots/sync-2026-12-14/live-immediate-1440.png` · `live-two-tabs-390.png` · `live-focus-sync-1440.png` · `live-ai-render-1440.png` · `live-voice-1440.png` · `local-ai-render-1440.png` · `local-sync-390.png`.

## 2026-12-14 — 안드로이드 3종 APK 크롬 직접 다운로드 페이지 `/apk/` (커밋 c0ee03f)

- **목적**: 폰에서 채팅으로 받은 APK가 삼성 내 파일/다운로드 폴더에 보이지 않아 설치를 못 하던 문제 → 크롬에서 눌러 바로 내려받는 전용 페이지.
- **파일**: `apk/index.html` + `apk/AIDODO-showcase-1.0.0-debug.apk`(8,112,904B) · `apk/AIDODO-kamf-1.0.0-debug.apk`(11,956,638B) · `apk/AIDODO-pro-1.0.0-debug.apk`(22,689,177B). 원본은 `downloads/aidodo-apk-20261214/`.
- **화면**: 모바일 390px 기준 카드 3장 — SHOWCASE 7.7MB · KAMF 11.4MB · PRO 21.6MB, 각 `download` 속성 링크(56px 버튼), `noindex,nofollow`, 디버그 빌드 고지, “출처를 알 수 없는 앱 허용”·Play 프로텍트 [무시하고 설치]·삼성 내 파일 대신 크롬 다운로드 목록 안내 4단계, 인앱 브라우저에서 열렸을 때 크롬으로 열기 안내, SHA-256 3개. 자체 CSS(공통 자산 미변경 → 캐시 버전 올릴 필요 없음).
- **배포 경로**: 이 저장소는 **GitHub Pages(main / root)** 로 서빙된다(Cloudflare Pages 아님, `server: GitHub.com`). `git push origin main` → `/apk/` 는 404 였다가 약 50초 뒤 200.
- **검증**: 로컬 `tools/verify_apk_local.py` **45/45** (index·3 APK HEAD 200·Content-Length 일치, 390/1440 버튼 3개·`download` 속성·탭 높이 56px·문구·가로 넘침 0·콘솔 에러 0), 라이브 `tools/verify_apk_live.py` **13/13** (`/apk` → `/apk/` 200, noindex, 390/1440 렌더, **실제 클릭 다운로드** `AIDODO-showcase-1.0.0-debug.apk` 8,112,904B). `curl` GET: 3개 모두 **200 · `application/vnd.android.package-archive` · Content-Length 정확 · SHA-256 원본 일치**.
- **참고**: `sw.js` 는 navigate 요청을 network-first 로 처리하므로 `/apk/` 도 항상 네트워크에서 받는다(오프라인 셸 키 `/` 에 마지막 navigate 응답이 덮어써지는 기존 동작은 그대로).
- **스크린샷**: `screenshots/apk-2026-12-14/apk-390.png` · `apk-1440.png` · `live-apk-390.png` · `live-apk-1440.png`.

## 2026-12-13 — 첫 화면 「공개 판단 사례」 피드 6건 · 「오늘의 내 판단 리포트」 (커밋 c81cc37·d737f95 · 자산 f1)

- **공개 판단 사례 피드**: 메모 입력창 바로 아래 `#feed` — 로그인·입력 없이 읽는 카드 **6건**(창업·매장 2 / 직장·이직 1 / 계약·협상 1 / 소비·생활 1 / 가족·주거 1). 카드마다 **상황 · 내 기준 · 포기한 것 · 고른 선택(강조) · 이유 · 추천 대상** 6칸. 데이터는 새 자산 `assets/cases.js`(`window.SHOWCASE_CASES`)에 ko/en/vi/ja/zh 5개국어로 분리.
- **정직 표기**: 섹션 상단 `예시 · 큐레이션 사례` 배지 + “아래 6건은 판단의 구조를 보여 주려고 만든 예시입니다. 실제 사용자 기록이 아니며, 사용자 수나 조회수는 세지 않습니다.” 카드마다 `예시` 태그. 사용자 수·조회수·평점 같은 수치는 화면·데이터 어디에도 만들지 않음.
- **주제 칩**: `전체 / 창업·매장 / 직장·이직 / 계약·협상 / 소비·생활 / 가족·주거` — 클릭 즉시 필터(`aria-pressed`, 건수 표시). 390px에서는 3×2 그리드.
- **「내 상황으로 비교해 보기」**: 카드 버튼 → 그 사례의 고민 틀(1인칭 2~3문장)이 메모창에 채워지고 화면이 메모 입력으로 이동·포커스(수정 중이던 기록은 새 기록으로 이어지도록 편집 상태 해제). 토스트 “예시 고민을 메모창에 옮겼습니다 · 내 조건으로 고쳐 쓰세요”. 카드 하단 `전문가 1차 소견` 링크는 기존 `data-pro-link`(pro.aidodo.kr `?from=showcase&…`)를 그대로 사용.
- **오늘의 내 판단 리포트**: `#report`(내 메모 목록 아래) — 메모 1건 이상이면 **기록 수 · PPR 규칙 수 · 마지막 기록일 · 지난 7일 건수**, **자주 드러난 기준**(문장 신호에서 읽은 기준 라벨 + “N건”, 최대 3개), **한 줄 정리**(가장 많은 기준·주제), **확정된 규칙**(PPR 1~2개 + 더보기 수), **다음에 남겨 볼 질문**(비용 신호가 없으면 비용 질문, PPR이 없으면 ‘왜’ 질문), 진단이 아님을 밝히는 하단 문구. 작성 전에는 “**메모 1개만 남기면 내 판단 성향 리포트가 만들어집니다**” 배너 + `한 줄 남기기` CTA. 계산은 브라우저에서 하고 별도 전송 없음. 문장에 없는 기준은 만들지 않는다(신호가 없으면 `아직 뚜렷한 기준이 보이지 않습니다`).
- **갱신 경로**: `renderList()`·`renderPprList()` 끝에서 `renderReport()` — 저장·수정·삭제·전체 삭제·언어 전환·로그인 동기화(`applyPull → renderList`) 모두 같은 경로로 다시 그려진다. 회원이면 서버에서 받은 기록도 리포트에 포함(모의 세션으로 확인).
- **5개국어**: `i18n.js` `DYN_ADD6`(피드·리포트 문구 45개 × 5개국어, 정적 요소는 DICT에도 등록), `cases.js` 6건 × 5개국어. 라벨 폭은 언어별(`en 72px·vi 86px·ja 66px·zh 60px·ko 54px`)로 잡아 라벨이 카드 안에서 어색하게 접히지 않게 함.
- **첫 화면 진입**: 히어로 아래 `예시 판단 사례 6건 먼저 읽기 ↓` 버튼(해시 이동 없이 부드러운 스크롤).
- **문서**: `llms.txt`(요약 0~9번·화면 구조·정직성 범위·영문 요약에 피드/리포트 추가), `privacy.html` 7절(사례는 예시 문장, 리포트는 브라우저 계산·별도 전송 없음).
- **자산**: `?v=20261213f1`(styles·i18n·cases·app), `sw.js` `showcase-shell-v2026-12-13f1`(cases.js 셸 추가).
- **검증**: 로컬 `tools/verify_feed_local.py` **118항목 통과** — 5개국어 카드 6건·6칸 라벨·정직 표기·키 누출 0, 칩 6종 필터/aria, 비교 버튼 → 메모창 채움 → 저장, 리포트 배너→1건→2건 갱신→새로고침 유지→삭제 시 배너 복귀, 회원(모의 sync 2건) 리포트, 1440·390 넘침 0·콘솔 에러 0. 라이브 `tools/verify_feed_live.py` **56항목 통과** — 배포 자산 확인, 5개국어, 1440 칩 필터(창업·매장 2건/전체 6건), 비교 버튼→메모 채움→저장→리포트, 390 필터·저장·리포트, 넘침 0·콘솔 에러 0. 회귀: `verify_judge_local.py` **210/210**, `verify_day_modal.py` 로컬 70/74(실패 4건은 로컬 http→api.aidodo.kr 세션 probe CORS — 알려진 로컬 전용).
- **스크린샷**: `screenshots/feed-2026-12-13/live-feed-1440.png` · `live-feed-390.png` (+ `local-feed-1440/390.png`, `local-report-1440/390.png`).

## 2026-12-13 — AI 판단 카드(6칸) · 추가 질문 1개 → PPR 확정 (커밋 abd7756 · 자산 j3)

- **결과 영역 개편**: 메모를 남기면 **6칸 AI 판단 카드** — ①발생 상황 ②핵심 문제 ③선택한 행동 ④판단 기준 ⑤결과 ⑥발견된 역량 후보 + **PPR 등록 후보**(상황·행동·기준). ①·③·⑤는 쓴 문장을 그대로 살리고, 문장에 없는 ④는 `아직 드러나지 않음 — 아래 질문의 답이 이 칸을 채웁니다`로 둔다(지어내지 않음).
- **추가 질문 1개 & PPR 확정**: 카드 바로 아래 예: *“당시 매출이 줄어들 것을 알면서도 예약 고객을 먼저 챙긴 이유가 무엇이었나요?”* 처럼 문장의 구도(손실↔대상, 비용, 미룸, 가족, 몸, 버팀)에 맞는 질문 1개 + 한 줄 입력·`[답변 반영]`. 답을 넣으면 `{상황} · {행동} — 기준: {답}` 규칙으로 확정되어 **내 PPR 규칙** 목록에 쌓인다(다시 쓰기·지우기·내보내기). 미로그인=이 브라우저(`showcase.ppr.v1`), 회원=`POST /v1/showcase/entries`(kind=memo · `meta.ppr`)로 계정 동기화, 실패는 기존 큐로 재전송.
- **API 연동 + 안전 폴백**: 로그인 시 `POST https://api.aidodo.kr/v1/showcase/analyze`(Gemini 2.5 Flash) 우선 → 401/404/5xx·시간 초과·`source:"fallback"`·깨진 JSON 이면 향상된 로컬 분석기로 계속(10분 백오프). 카드 머리에 `AI 분석 · Gemini` / `브라우저 분석 · 전송 없음` 칩으로 출처 표시. 미로그인은 기본 로컬(사이트의 ‘서버로 보내지 않습니다’ 유지)이고, 카드의 `[AI 분석으로 더 정확하게]`를 눌렀을 때만 전송(`showcase.aiopt.v1`, 되돌리기 가능).
- **로컬 분석기**: 5개국어 신호(손실·비용·미룸·가족·몸·고객·기록·버팀)로 6칸·질문·역량을 만든다. 다섯 언어 예시 4종에서 각각 자연스러운 질문이 나오도록 신호 보정(vi `đánh giá` 오인 제거, zh 营业额·预订·不过 추가).
- **Showcase → PRO 연결**: `내 PPR 규칙` 아래 `[내 판단으로 PRO 초안 만들기]` + 지갑·푸터·배너 상세의 pro 링크를 `?from=showcase&cases={메모}&ppr={PPR}&name={표시이름}&field={분야}&know={최근 PPR}` 로 통일. field 는 기초정보(일·관심사)에 적힌 경우에만 PRO 선택지 라벨(IT · 아키텍처 등)로 매핑.
- **문구·문서**: 5개국어 60여 키(`DYN_ADD5` — 카드 라벨·질문 템플릿·PPR·AI 토글·PRO CTA), `privacy.html` 2·7절(선택 AI 분석·Google LLC 위탁 표), `llms.txt`(카드·PPR·정직성 범위), `resultNote`. 자산 `?v=20261213j3`, `sw.js` `showcase-shell-v2026-12-13j3`.
- **검증**: 로컬 `tools/verify_judge_local.py` **205항목 통과** — 5개국어×예시 4종 6칸·질문, 미로그인 analyze 요청 0건, 390/1440 넘침 0, 답변→PPR 확정·새로고침 유지·수정(중복 없음)·삭제, mock AI 200(칩·payload `{text,lang,context}`·`meta.ppr` POST)·404/500/깨짐/모양부족/서버폴백→로컬 유지, AI 토글 켜기/끄기, PRO 파라미터(cases·ppr·name·field·know). 라이브 `tools/verify_judge_live.py` **44항목 통과** — 게스트 5개국어 카드·콘솔 에러 0·넘침 0, PPR 유지/삭제, `[AI로 분석]`→실 Gemini(`AI 분석 · Gemini`)로 6칸 갱신, PRO 링크→`pro.aidodo.kr` 배너·`[초안 채우기]`가 노하우 한 줄 채움. 회원 `tools/verify_judge_member_live.py` **14항목 통과**(임시 회원 생성→삭제) — AI 카드, `내 계정에 동기화`, 서버 `showcase_entries` `meta.ppr` 1건, 로컬 캐시 삭제 후 서버에서 복원. 기존 월간 일기 회귀 `verify_day_modal.py` 72/74(실패 2건은 배포 중 세션 probe 끊김 — 콘솔 에러 0).
- **백엔드**: `work/b2b-aidodo-api` v1.18.0 — `src/showcaseAnalyze.js`(공개·IP 30회/시간·Gemini 2.5 Flash·결정론 폴백·기준이 행동/결과 재진술이면 비움), 테스트 14건 추가(전체 378 통과), `render.yaml` env 3종. 라이브 `source:"gemini"` 확인.
- **스크린샷**: `screenshots/judge-local/`(카드 1440·390, AI 카드, PPR 확정, PPR 목록+PRO CTA), `screenshots/judge-live/`(AI 카드, PRO 연결).

## 2026-12-13 — 미주 QA T06·T26·404 (커밋 104d6e9)

- **로그인/미로그인 구분**: 메모 화면 상태줄 `#syncLine`에 상태 칩 `#syncChip` — `미로그인`(회색) / `로그인됨`(초록, 동기화 중엔 점 펄스). `app.js` `setSyncStateUI()`가 `refreshSyncBar()`와 언어 전환(`showcase:lang`)마다 칩·드로어 안내를 다시 쓴다. 드로어 하단 안내도 상태별로 바뀐다(미로그인=이 브라우저에만 / 로그인=계정 동기화·언제든 내보내기·삭제). 5개국어(`stateGuest`·`stateMember`·`drawerNote`·`drawerNoteMember`) 추가, 런타임용으로 DICT·DYN 양쪽에 등록.
- **계정·개인정보 삭제 문의 경로(T26)**: 푸터 링크줄에 `개인정보처리방침`·`이용약관`·`내 계정(/account/)`·`계정·개인정보 삭제 문의(ydlee@krsys.net)`·`판크(PANC) 명함` 추가하고 사업자 정보 블록에도 삭제 문의 줄(`bizDeleteLine`) 추가. 설정(내 기초정보) 개인정보 박스에 `계정 삭제·개인정보 문의: ydlee@krsys.net · 내 계정 · 개인정보처리방침 · 이용약관`(`profContact`) 연결. 링크는 `/privacy.html`·`/terms.html` 로컬·라이브 200 확인.
- **연락처 통일**: `cs@krsys.net` 0건 → `ydlee@krsys.net`(index JSON-LD·푸터·llms.txt), `1544-7668` → `02-1544-7668`(JSON-LD telephone `+82-2-1544-7668` 포함). `llms.txt`의 "메모는 브라우저에만 저장" 서술을 **미로그인=브라우저 / 로그인=계정 동기화**로 정정(한·영), last-updated 2026-12-13.
- **8개 사이트 표기**: 푸터 생태계 목록을 AIDODO 8개 사이트로 정리하고 판크 명함은 링크줄로 분리(`ecoSummary` 5개국어 "8개 사이트").
- **404**: 브랜드 `404.html` — 메모 화면·월간 일기·내 계정(통합 로그인), 저장 위치 설명, 계정 삭제·개인정보 문의·약관·개인정보·사업자 정보. 라이브 없는 주소가 HTTP 404 + 브랜드 페이지로 응답.
- **모바일 라벨·헤더**: 공통 위젯 shadow root 스타일 주입으로 **430px 이하에서도 `로그인` 글자 라벨** 유지. 라벨이 들어가며 390px 헤더가 한 줄 더 늘어나던 것을 ≤430px 간격·언어 버튼 패딩 조정으로 **라이브와 같은 2줄(107px)** 로 되돌리고, ≤380px(갤럭시 360 등)에서는 로고 마크만 남긴다.
- **자산**: `styles.css`·`i18n.js`·`app.js` `?v=20261213q1`, `sw.js` `showcase-shell-v2026-12-13q1`.
- **검증**: 로컬 45/45(상태 칩·드로어 문구·푸터/설정 삭제 경로·약관 링크·EN 전환·404 1440/390 가로 넘침 0), 라이브 45/45, 회원 상태는 `api.aidodo.kr/v1/account/session` 응답을 가로채(mock) 확인 — 칩 `로그인됨`, 상태줄 `이 기기 0건이 내 계정과 동기화됩니다`, 메모 안내 `로그인 중입니다…`, 드로어 `지금은 로그인 상태입니다…`(`screenshots/qa-2026-12-13/1440-ko-member-state-mocked.png`). 기존 `tools/verify_day_modal.py` 회귀 — 라이브 72/74(실패 2건은 빠른 해시 이동 때 세션 probe `api.aidodo.kr/v1/account/session` 요청이 끊긴 것으로 콘솔 에러는 0건), 로컬 70/74(4건 모두 로컬 http→api CORS). 스크린샷 `screenshots/qa-2026-12-13/`.


## 2026-12-12 22:25 — 기초정보 맨 위 「필수 기본정보 3종」 카드 (생년월일·지역·성별)

- **카드**: `#profile` 화면 최상단에 `#reqCard` — 제목 `필수 기본정보 · 기업 매칭 기준`, 배지 `필수 3/3 완료`(초록) / `미입력 N건`(호박색). 필드 3개(생년월일 `input[type=date]` required · 지역 `text` required · 성별 남성/여성 라디오 required)를 데스크톱은 한 줄, 640px 미만은 카드 안에 세로로 모아 한 화면에 둔다. `[필수 기본정보 저장]`은 셋 다 찼는지 검증(빈 값·잘못된 날짜·오늘 이후 날짜·2자 미만 지역 차단) 후 저장.
- **저장(중복 없음)**: `showcase.profile.v1`의 `kind: 'birth' | 'region' | 'gender'` 행을 **종류마다 1건**으로 유지한다. 기존 행이 있으면 그 행의 `title`만 갱신하고(같은 `localId` → `POST /v1/showcase/profile`이 upsert), 없으면 새 `localId`로 만든다. 같은 종류의 옛 중복 행은 저장 시 정리(로컬 삭제 + `DELETE /v1/showcase/profile/:localId`). 로그인 상태면 3종을 서버에 upsert하고 상태 문구로 `내 계정에 저장했습니다 · 기기 간 동기화`(실패 시 `저장했습니다 · 서버에 연결되면 다시 보냅니다`)를 보여 준다.
- **아래 목록과 동기화**: `기초정보 추가` 칩에서 `생년월일·지역·성별`을 빼고(먹는 약·알레르기·반려동물·식단·일·관심사·기타만), 등록 목록에는 같은 행이 `필수` 표시와 함께 보인다. 목록에서 지우면 카드·배지·안내가 즉시 같이 바뀌고, `카드에서 수정`은 카드의 해당 칸으로 이동한다.
- **일기·지갑 상단 안내**: 로그인했거나 이미 기록이 있는 상태에서 3종 중 하나라도 비면 `#memo`·`#wallet` 맨 위에 「생년월일·지역·성별(필수 3종)을 먼저 입력해야 기업으로부터 선택(매칭)받을 수 있습니다」 + `필수 정보 입력하기 →`(`#profile`). 3종이 다 차면 두 안내는 사라진다.
- **5개국어**: 카드 문구·배지·게이트·오류 문구를 `ko/en/vi/ja/zh`로 추가(`i18n.js` ADD3·DYN_ADD3).
- **검증(로컬 36항목 · 라이브 26항목 · upsert 9항목 모두 통과)**: 로컬 정적 서버 — 빈 값 차단, 3종 저장, 재저장해도 3건, 재방문 복원, 목록에서 삭제 시 카드·안내 동기화, 5개국어 제목, 390·1440 가로 넘침 0·콘솔 에러 0. 라이브(임시 회원 `req3-e2e-…@sso-qa.net` 생성 → SSO 로그인 → 삭제) — 게스트 배지 `미입력 3건`·안내 숨김, 회원 로그인 시 일기·지갑 안내 표시, 3종 저장 후 배지 `필수 3/3 완료`·상태 `내 계정에 저장했습니다`, 서버 `GET /v1/showcase/sync`에 `birth/region/gender` 각 1건, 재저장 후에도 3건, 새 브라우저 세션(390)에서 값·배지 복원·안내 숨김, 콘솔 에러 0·가로 넘침 0. 값 변경 재저장(`서울 강남구`→`부산 해운대구`, 성별 female→male) 시 서버 행 id 3개 그대로·title만 갱신·DB 활성 행 3건 확인. 테스트 기초정보 행과 임시 회원은 검증 후 삭제.
- **자산**: styles.css·app.js·i18n.js `?v=20261212n4`, `sw.js` `showcase-shell-v2026-12-12n4`. 스크린샷 `screenshots/req3-local/`, `screenshots/req3-live/`.
- **스크립트**: `tools/verify_req3_local.py`(로컬 8811 정적 서버), `tools/verify_req3_live.py`(라이브·임시 회원), `tools/verify_req3_upsert_live.py`(값 변경 upsert), `tools/shot_gates.py`.

## 2026-12-12 — 로그인 후 서버 동기화 (2단계-1) + 가치·기업 매칭 안내

- **동기화**: 로그인(공통 위젯 `aidodo:account` 또는 `GET /v1/account/session?probe=1`)되면 `GET /v1/showcase/sync` 로 서버 기록·기초정보를 받아 로컬과 합치고(서버가 최신인 행만), 로컬 캐시는 그대로 유지한다.
- **이관**: 이 기기에 기록/포인트가 있으면 최초 1회 `"이 기기의 기록 N건(포인트 P)을 내 계정에 저장할까요?"` 확인 후 `POST /v1/showcase/entries`(100건 배치)·`POST /v1/showcase/profile`·`POST /v1/showcase/files`(사진 base64)·`POST /v1/wallet/migrate` 실행.
- **이후 쓰기**: 메모·일기 추가/수정/삭제와 기초정보 추가/수정/삭제를 localStorage 에 먼저 쓰고 로그인 상태면 `POST/PATCH/DELETE /v1/showcase/*` 로 즉시 반영. 실패는 큐(`showcase.sync.v1`)에 쌓아 다음 로그인·동기화·online 이벤트에서 재전송(localId 멱등). 사진은 `POST /v1/showcase/files` → `GET /v1/showcase/files/:id/url`(5분 서명 URL)로 표시.
- **지갑**: `GET /v1/wallet` 잔액·정산 대기·원장(플랫폼·사유·증감·일자) 표시, 로그인 시 서버 원장 / 비로그인 시 로컬 체험 잔액.
- **개인정보**: 기초정보 상단 안내(로그인 시 서버 암호화 저장·언제든 삭제)와 **내보내기(JSON)·내 기록 전체 삭제**(로그인 시 서버 soft delete 동반) 버튼. `privacy.html` 개정(8개 사이트 공통): "비로그인 시 브라우저 로컬 저장, 로그인 시 기기 간 동기화를 위해 서버 저장(삭제 가능)".
- **가치 안내(5개국어)**: 로그인 + 기초정보 0건이면 오늘 일기 화면에 「기초정보를 채워야 내 데이터의 가치가 높아집니다」 배너 + `기초정보 채우기 →`(#profile). 기초정보 탭·지갑 탭 상단에 「기초정보가 탄탄해야 기업으로부터 선택받아 수익·혜택」·기업 매칭 준비도(0–2 낮음 / 3–5 보통 / 6+ 높음) 안내. 금액은 확정 전 표기하지 않는다.
- **기초정보 종류 확장**: `birth`(생년월일)·`region`(지역)·`gender`(성별 — male/female/none 코드 저장, 화면에서 번역). 동일하게 `POST /v1/showcase/profile` 로 동기화.
- **검증**: 실서버 라이브 — 메모 POST 201 · 수정 PATCH 200 · 삭제 DELETE 200 · 새 기기(로컬 캐시 삭제) 재로그인 시 서버 기록 복원 · 지갑 이관 3,000 P · 기초정보 201(성별 여성/생년월일) · 1440·390 콘솔 에러 0·가로 넘침 0.
- **자산**: styles.css·app.js·i18n.js `?v=20261212n2`, `sw.js` `showcase-shell-v2026-12-12n2`, 공통 위젯 `?v=20261212w2`.

## 2026-12-13 — AI 고객센터 임베드 챗봇 (cs.aidodo.kr)

- `index.html` 끝에 한 줄: `<script src="https://cs.aidodo.kr/widget.js" data-site="showcase" defer></script>` — 우측 하단 「AI 상담」 → Showcase 상담 AI(08) 인사 → 상담 접수·전체 화면(`https://cs.aidodo.kr/?site=showcase`).
- 라이브 검증(Playwright 1440×900 · 390×844): 위젯 노출·전담 에이전트 인사말·콘솔 에러 0·페이지 오류 0·가로 넘침 0px(`scrollWidth == innerWidth`).
- `sw.js` 캐시 이름 갱신(셸 캐시에 `/index.html` 포함).
- 스크린샷: `work/cs-aidodo/.qa/embed8/showcase-*.png`

## 2026-12-16 — 담당 연락을 신청란에서 빼고 페이지 맨 뒤 한 줄로 (심플)

- 사용자 지시 「담당자는 심플하게 맨뒤로 배치」 반영. `#apply` 신청란에서 담당 안내 2종(`.ap-who-inline` 제목 아래 한 줄 · `aside.ap-who` 담당 카드)을 제거하고, 폼만 남겼다(`.ap-grid` 단일 열).
- 푸터 **마지막 줄**에 한 줄: `담당 강수연 본부장 · 고도희 총괄 · godori@aidodo.kr · 02-1544-7668` (`.foot-owner`, 5개국어 `footOps` 키 갱신, 사업자 정보 줄에서 중복된 전화·메일 제거).
- 모바일에서 우하단 「AI 상담」 버튼이 마지막 줄을 가리지 않게 `.foot-in` 아래 여백 92px, 전화·메일은 줄바꿈 금지(`white-space:nowrap`).
- 검증(라이브 https://showcase.aidodo.kr, Playwright 1440×900 · 390×844, `?lang=ko`·`en`·`ja`): 가로 넘침 **0px**(`scrollWidth == innerWidth`), 콘솔 에러 **0**, 페이지 오류 **0**, 담당 줄이 푸터 최하단·신청란 내 담당 문구 0건.
- 커밋 `169bde3` (main). 자산 `?v=20261216owner4`, `sw.js` `showcase-shell-v2026-12-16owner4`.
- 스크린샷: `downloads/showcase-clean-390.png`, `downloads/showcase-apply-390.png`.

## 2026-12-17 — Showcase 메뉴 정리 (메뉴 통합 15→10 · 첫 화면 순서 · 예시 기준 표기 · 내부 코드 제거) (커밋 `b5b6a77`)

- **배경**: 영도 님이 전달한 `# Showcase 메뉴 정리안 (2026-12-17 라이브 점검)` 9가지를 반영했다.
- **1) 중복 메뉴 정리**: 서랍의 `내 계정 (AIDODO 통합 회원)` 링크와 푸터의 `내 계정`·`앱 설치`를 뺐다(계정은 상단 로그인·계정 위젯 하나로, 앱 설치는 서랍 항목 하나로). 푸터 `도입 · 체험 신청`은 `기업 파일럿 신청`으로 통일(헤더 CTA·서랍과 같은 이름·같은 폼). 서랍 항목 15개 → **10개**.
- **2) 겹치는 개념 통합**: 서랍에 `기록`(메모하기 · 월간 일기 · 오늘의 판단 리포트)과 `보상 설명`(나의 미래자산 · 포인트 지갑 · 어떻게 돈이 되나) 두 항목으로 묶었다. 화면 위에는 묶음 탭 `.gtabs` — 기록 탭(메모 / 월간 일기 / 오늘의 내 판단 리포트)은 `#memo`·`#calendar`·`#digest`, 보상 설명 탭(나의 미래자산 / 포인트 지갑 (준비 중) / 어떻게 돈이 되나)은 `#future`·`#wallet`·`#money` 맨 위에 있고, 클릭 시 `setView()`로 이동하며 서랍 항목도 `data-group`으로 활성 표시된다.
- **3) 예시 화면 메뉴 내리기**: `AI 비서 연결하기 (준비 중)`·`오늘의 연결 · 혜택 (준비 중)`은 메뉴 이름에 표기, `포인트 지갑 (준비 중)`은 보상 설명 탭·서랍 설명에 표기.
- **4) 미래자산 금액 표기**: 첫 화면 칩을 `나의 미래자산 · 추정 45,000원 (예시 기준 · 참고치)`로 바꾸고 칩 글꼴·굵기를 낮춤(줄바꿈 허용). 바로 아래 `기업 파일럿 검증 전 추정 참고치이며 확정 보상이 아닙니다.` 문구 유지.
- **5) 내부 코드 노출 제거**: AI 안경 화면 관심 등록 버튼이 `관심 등록 · wearCh3t`처럼 i18n 키를 그대로 보이던 것 → `관심 등록 · AI 안경 / 스마트워치 / 헬스 앱`으로 교체(`i18n.js` `CLEAN`에 `wearCh3t/4t/5t` 한국어 포함 5개국어).
- **6) 역할 설명을 첫 화면 위로**: `경험 메모 → PANC 명함 → PRO 상담` `path-strip`을 `#view-memo` 맨 위(개인정보 입력 요청·메모 입력보다 먼저)로 옮겼다.
- **7) 개인정보 입력 순서 변경**: `#view-profile`에서 설명(`MY BASELINE`)을 `생년월일·지역·성별` 요청 카드(`#reqCard`)보다 위로 옮겼다. 첫 화면에서는 역할 설명 → 기록 탭 → `#memoGate` → 메모 폼 순서.
- **8) 예시 데이터 구분**: 달력 집계를 `예시 기록 4일 · 5건`(처음 방문)처럼 내 기록과 따로 셈. 예시 날짜 `aria-label`(`…, 예시 기록 1건`), 하루 목록의 예시 항목에 `예시` 배지(`.dp-sample`), 혼합 날짜는 `내 기록 m건 · 예시 기록 s건`으로 표시.
- **9) 메뉴 이름과 도착 화면 일치**: 푸터 `계정·개인정보 삭제 문의` → `계정 삭제 요청`(도착 화면 제목과 일치), `도입 · 체험 신청` → `기업 파일럿 신청`.
- **5개국어**: 새 `CLEAN` 사전(ko·en·vi·ja·zh)으로 위 문구와 누락돼 있던 서랍 그룹 라벨(`오늘`), `오늘의 연결 · 혜택` 설명, 기초정보 개인정보 안내·내보내기 버튼을 보강. 새 키 28개 초과 5개국어 확인, EN/VI/JA/ZH 서랍·첫 화면 한글 잔여 0, 프로필 EN 한글 잔여 0.
- **문서**: `llms.txt` 메뉴·탭 구조 갱신, `last-updated: 2026-12-17`.
- **자산**: `styles.css`·`i18n.js`·`app.js` `?v=20261217clean1`, `sw.js` `showcase-shell-v2026-12-17clean1`.
- **검증**: `tools/verify_menu_clean.py` **로컬 166/166 · 라이브 166/166** — 서랍 10항목·중복 제거·준비 중 2개·탭 6개 이동·첫 화면/기초정보 순서·AI 안경 라벨·금액 `(예시 기준 · 참고치)`·달력 예시/내 기록 구분·5개국어 키 24개·1440/390 KO·EN 전 화면 가로 넘침 0px·콘솔/페이지 에러 0·i18n 키 노출 0. 라이브 스크린샷: `downloads/showcase-menu-clean-1440.png` · `downloads/showcase-menu-clean-390.png` · `downloads/showcase-menu-clean-drawer-390.png`.
