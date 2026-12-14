# 배포·검증 기록 — showcase.aidodo.kr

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
