# 배포·검증 기록 — showcase.aidodo.kr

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
