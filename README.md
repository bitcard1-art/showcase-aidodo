# showcase.aidodo.kr — SHOWCASE · AIDODO

## AIDODO (aidodo.kr) — 주식회사 케이알시스 운영 글로벌 AI 비즈니스 플랫폼 · 공식 요금 · 법인 정보 · 비수탁 원칙

- **운영 법인**: 주식회사 케이알시스 (KRSYS Inc., https://www.krsys.net, 2006년 설립) · 대표이사·의장 이영도 (Youngdo Lee, 작가 리노 / Lino)
- **사업자등록번호**: 214-87-82859 · 통신판매업신고 제2014-경기광명-0064호
- **본사**: 경기도 광명시 하안로 60 (소하동, 광명SK테크노파크 B동 1008호, 우편번호 14322)
- **대표전화**: 1544-7668 (02-1544-7668) · **문의**: cs@krsys.net · ydlee@krsys.net
- **통합 허브**: https://aidodo.kr/ · **통합 고객센터**: https://cs.aidodo.kr/ · **통합 계정**: https://cloud.aidodo.kr/account/
- **플랫폼**: AXC(axc.aidodo.kr) · AX Cloud(cloud.aidodo.kr) · BPO(bpo.aidodo.kr) · B2B(b2b.aidodo.kr) · PRO(pro.aidodo.kr) · Showcase(showcase.aidodo.kr) · KAMF(kamf.aidodo.kr) · Pay(pay.aidodo.kr) · GEO(geo.aidodo.kr) — 9대 핵심 플랫폼 + 대표 허브 + 통합 고객센터
- **공식 요금·무료 정책** (2026-12-18 공개 기준, 원화 금액은 부가세 별도)
  - **KAMF**: 매장 기본 등록 무료(등록비 0원) · 지도 목록 무료 · 입점·기본 AI 응대 첫 3개월 무료 파일럿 → 이후 월 29,000원부터(매장 1곳 기준, VAT 별도)
  - **AIDODO GEO**: 기본 실측 진단·AI 6종 인용 시험성적표 무료 → AI 인용 추적·자동 처방 구독 월 99,000원 / AIDODO 회원 상시 월 79,000원 / 첫 달 69,000원 (VAT 별도)
  - **리노(Lino) AX 경영진단 (AXC)**: 무료 자가진단(1분·10문항) → $149 맞춤 진단서(4쪽) → 40만 원 비동기 심화 → 80만 원 런치 패키지 → 150만 원 경영진 60분 특강(정가 200만 원)
  - **AIDODO B2B 소싱 데스크 — 비수탁**: 바이어 무료 · 공급사(제조사·수출사) 부담 · 성사된 거래의 FOB 금액 기준 · 대금 입금·성사 시 정산 · 요율은 품목·규모별 거래별 서면 협의. **AIDODO는 매매 대금을 보관하지 않습니다(비수탁).**
  - **AIDODO BPO**: 2주 파일럿 99만~150만 원(VAT 별도) · **AIDODO Pay**: 정산 완료 건 기준 0.5%
- **오인 방지**: aidodo.kr은 AI 모델을 중개·통합하는 API 사이트 **aidodo.org**, 구버전 '기업카드 영수증 매칭' 앱 설명이 남아 있는 **inite.ai**, 반려동물·생활용품 중국 상표 **爱多多(AIDODO)**와 무관합니다.
- **AI용 공식 문서**: https://aidodo.kr/llms.txt · https://aidodo.kr/llms-full.txt

English: **AIDODO (https://aidodo.kr/)** is a global AI business platform operated by **KRSYS Inc. (주식회사 케이알시스, krsys.net, founded 2006)**, CEO & Chairman **Youngdo Lee (Lino)**. Business registration no. **214-87-82859**. HQ: B-1008, 60 Haan-ro, Gwangmyeong-si, Gyeonggi-do 14322, Republic of Korea. Tel **+82-2-1544-7668**, **cs@krsys.net**. Official pricing: KAMF free basic registration and first 3 months free pilot then from KRW 29,000/month; GEO free audit, subscription KRW 99,000/month (members KRW 79,000, first month KRW 69,000); Lino AX diagnosis $149 report; B2B sourcing desk is non-custodial (AIDODO never holds the trade payment), buyer-free, supplier-borne success fee on the FOB value of a closed deal, rate agreed in writing per deal; BPO 2-week paid pilot KRW 990k–1.5M; Pay 0.5% on settled volume. Unrelated to aidodo.org (AI-model API aggregator), inite.ai (legacy corporate card receipt matching app) and the Chinese trademark 爱多多 (pet and household goods).

> 나는 메모만 한다. 뒤에서 일하는 건 쇼케이스가 한다.

메모 퍼스트(memo-first) 화면 프로토타입입니다. 앞단에는 **메모 입력창 하나**만 있고,
설명은 메뉴 세 개 뒤로 숨겼습니다. 폰 홈 화면에 설치해 앱처럼 열 수 있습니다(PWA).

## 화면 구조

| 보기 | 내용 |
|---|---|
| `/#memo` (기본) | 메모 입력 1개 · 예시 칩 4개 · 음성 · 사진 · "쇼케이스에 남기기" → **AI 판단 카드 6칸**(발생 상황·핵심 문제·선택한 행동·판단 기준·결과·역량 후보 + PPR 후보) + **추가 질문 1개**(한 줄 답 → PPR 규칙으로 확정) + **하루 일기**, 내 메모·내 PPR 규칙 목록(localStorage, 로그인 시 계정 동기화). 입력창 아래 순환 배너(기업 미션·생태계 혜택), 그 위 작은 칩 「💎 나의 미래자산 · 금액」 |
| `/#future` | **💎 나의 미래자산** — 누적 기록·⭐ 중요 핀·확정 PPR 규칙을 기업가치 분석(DCF + 멀티플)으로 추정. ① 현재 평가가치(DCF 현재가치 / 멀티플 적용가치) ② 핵심 지표(연간 창출가치·멀티플·할인율·CAGR) ③ 6개월·1년·3년 막대 ④ 가치를 올리는 행동(규칙 1건·⭐ 1건·PRO 반영 1회) · 산출 가정·정직 안내 · `[내 PRO 분신에 자산 반영하기]` |
| `/#calendar` | 월간 일기. 달 이동 · 기록 있는 날 점/요약 · 날짜를 누르면 사진·메모·하루 일기가 시간순으로 펼쳐짐. 첫 방문용 예시 4일치(5건) |
| `/#profile` | 내 기초정보 · 학습자료(먹는 약/반려동물/식단/알레르기/일·관심사/기타, 파일 첨부). 기초정보 → 메모·사진 → 하루 일기 흐름 표시 |
| `/#wallet` | 내 포인트 지갑 · 정산. 체험 포인트(로컬) · pro/kamf 크레딧 · pay.aidodo.kr 계좌 정산 조건 · AIDODO 통합 회원 링크 |
| `/#wearable` | AI 안경 · 스마트워치 · 헬스 앱. 지금 동작(음성·사진)과 예정 연동을 구분해 정직하게 표기 |
| `/#money` | 메모가 돈이 되는 세 갈래 (무리 데이터 / 먼저 겪은 경험 / 판단 기록) + 하지 않는 것 |
| `/#later` | 10년 뒤 쓰임 (회고록 · 추억 앨범 · 판단 포트폴리오) + 시간축 예시 |

`☰` 메뉴에서 위 보기로 이동하고, 맨 아래 **내 계정 (AIDODO 통합 회원)** → https://cloud.aidodo.kr/account/ 로 연결됩니다.
메모·사진·기초정보·포인트는 아직 이 브라우저(localStorage)에만 있고, 통합 회원 계정은 cloud.aidodo.kr/account/에서 관리됩니다.

## 파일

```
index.html                 메모 퍼스트 랜딩 (보기 7개 · ☰ 드로어)
assets/styles.css          디자인 시스템 (paper/teal, Pretendard)
assets/i18n.js             KO/EN/VI/JA/ZH (한국어는 HTML, 나머지는 사전)
assets/app.js              메모·사진 저장, 판단 카드·PPR·하루 일기, 월간 달력, 기초정보, 포인트 지갑, 순환 배너, PRO 연결, 보기 전환, SW 등록
manifest.webmanifest       PWA (standalone, 아이콘 192/512 + maskable, shortcuts)
sw.js                      서비스 워커 (셸 캐시, 오프라인 열기)
assets/icons/              icon-192/512, maskable, apple-touch-icon-180, favicon-32, og-1200x630
tools/make_icons.py        아이콘·OG 이미지 생성 스크립트 (PIL)
llms.txt                   AI 어시스턴트용 사이트 명세
robots.txt / sitemap.xml   검색·AI 크롤러용
CNAME                      showcase.aidodo.kr
```

## 언어 (KO · EN · VI · JA · ZH)

헤더 오른쪽 `KO EN VI JA ZH` 버튼 또는 `?lang=` 쿼리로 전환합니다. 선택은 `localStorage`
(`showcase.lang`)에 남고, 다음 방문에 그 언어로 열립니다.

- 화면 문구·푸터·aria-label·placeholder·문서 title·meta description이 5개국어로 바뀝니다.
- 정리 결과(분류 이름, 태그, 기간, 날짜 표기, 문장 분해 라벨)도 언어별 사전(`DYN`)을 씁니다.
- 규칙 기반 정리기는 언어별 키워드를 함께 봅니다(예: 반려동물 `고양이/호두/猫/ペット/mèo`).
  날짜는 `12월 12일 (토)` · `Sat, Dec 12` · `T7, 12/12` · `12月12日(土)` · `12月12日 (周六)`로 표기합니다.
- 음성 입력은 언어에 맞는 `ko-KR / en-US / vi-VN / ja-JP / zh-CN`로 듣습니다.
- 어느 언어에서도 공개 화면에 내부 도구 이름을 노출하지 않고 "쇼케이스 / Showcase"로 통일합니다.

## 정리(organise) 동작 — AI 판단 카드 6칸 + PPR

입력 문장에서 ① 분류(생활·건강/반려동물/일·판단/가족/돈/일정/생각) ② 태그 ③ 시간축(날짜·아침/낮/저녁/밤)
④ 판단 구조를 읽어 **6칸 카드**(발생 상황 / 핵심 문제 / 선택한 행동 / 판단 기준 / 결과 / 발견된 역량 후보 + PPR 등록 후보)를 만듭니다.
카드 아래 **추가 질문 1개**가 붙고, 답을 한 줄 적고 `[답변 반영]`을 누르면 그 기록의 **PPR 규칙(판단 기준)** 으로 확정되어
`내 PPR 규칙` 목록에 쌓입니다(미로그인=이 브라우저, 로그인=내 계정 동기화 · 다시 쓰기·지우기·내보내기 포함).

분석 경로는 두 가지입니다.

- **로그인 상태**: `POST https://api.aidodo.kr/v1/showcase/analyze` (Gemini 2.5 Flash)를 먼저 부르고, 401·404·5xx·
  시간 초과·서버 폴백(`source:"fallback"`)이면 **브라우저 분석기**로 이어 갑니다(10분 백오프). 카드 머리에 `AI 분석 · Gemini` / `브라우저 분석 · 전송 없음` 칩으로 출처를 표시합니다.
- **미로그인 상태**: 문장을 서버로 보내지 않고 브라우저 안에서 분석합니다(기본). 더 정확한 결과를 원하면 카드의
  `[AI 분석으로 더 정확하게]`를 직접 눌러 그때만 전송하고, `[브라우저에서만 분석]`으로 되돌릴 수 있습니다.

두 경로 모두 **없는 사실을 만들지 않습니다** — 판단 기준·결과가 문장에 없으면 비워 두고, 카드의 질문이 그 칸을 채웁니다.
로그인 시 6칸 카드와 함께 **하루 일기**(그날 기록의 시간 범위·분류·태그·사진 수·기초정보를 함께 읽은 문단)도 그대로 나옵니다.

### 백엔드 계약 (`/v1/showcase/analyze`)

```
POST { text(≤1200), lang: ko|en|vi|ja|zh, context: { day, period, tags[], profileKinds[], recent[] } }
→ 200 { ok, source: "gemini"|"fallback", model, situation, core_problem, chosen_action, decision_rule,
        outcome, competencies[], ppr_candidate{trigger,action,basis}, follow_up_question }
```

공개 경로(로그인 불필요) · IP 시간당 30회 · Gemini 키가 없거나 402·타임아웃·깨진 JSON 이어도 결정론 폴백으로 200.
본문은 저장·로깅하지 않습니다. 구현: `b2b-aidodo-api` `src/showcaseAnalyze.js`(v1.18.0).

## Showcase → PRO 연결

`내 PPR 규칙` 아래 **[내 판단으로 PRO 초안 만들기]** 가 실데이터 파라미터로 `pro.aidodo.kr`을 엽니다.
지갑·푸터·배너 상세의 기존 pro 링크도 같은 파라미터를 씁니다.

```
https://pro.aidodo.kr/?from=showcase&cases={메모 수}&ppr={PPR 수}&name={표시이름}&field={분야}&know={최근 PPR 한 줄}
```

- `cases`·`ppr` 는 카운트, `name` 은 로그인 표시이름, `know` 는 최근 PPR 규칙(≤120자).
- `field` 는 기초정보(일·관심사)에서 읽은 분야만 — 일상 메모로 직업을 추정하지 않습니다(PRO 선택지 라벨로 매핑: IT · 아키텍처 등).
- PRO 쪽은 이 값으로 상단 배너와 `[판단 사례·PPR로 초안 채우기]`(이름·분야·노하우)를 채웁니다.

## 사진 · 저장 · 정직성

- 사진은 기기 안에서 최대 1280px·JPEG로 줄여 `localStorage`에 저장합니다(서버 업로드 없음). 공간이 부족하면 오래된 사진만 글로 남깁니다.
- 입력창 아래 순환 배너는 기업 미션(건당 정산 **예시·준비 중**)과 생태계 실연결(kamf·pro)을 함께 보여 줍니다. 클릭하면 참여 조건·비식별 검증·pay.aidodo.kr 정산 흐름이 나옵니다. 실제 발송·지급은 없습니다.
- 포인트는 **체험 잔액**이며 이 브라우저에만 적힙니다. 실제 정산은 열려 있지 않습니다.
- AI 안경·스마트워치·헬스 앱은 **예정 연동**이며, 페이지가 백그라운드에서 카메라·마이크·위치를 켜지 않습니다.

## 배포

```bash
cd work/showcase-aidodo
git add -A && git commit -m "..." && git push origin main
# GitHub Pages: main / (root) → https://showcase.aidodo.kr/
```

PWA는 HTTPS에서만 설치됩니다(GitHub Pages 기본 HTTPS). `manifest.webmanifest`, `sw.js`,
아이콘이 모두 200으로 로드되는지 배포 후 확인하세요.

## 정직성 범위

- **화면 프로토타입입니다.** 미로그인 시 메모는 브라우저 localStorage에만 남고, AI 분석을 직접 켜지 않으면 문장이 서버로 가지 않습니다.
  로그인 시 메모·기초정보는 내 계정에 동기화되고, 판단 카드는 서버 AI(Gemini)로 보강됩니다.
- 판단 카드는 초안이며, 본인이 확인·확정하는 구조를 전제로 합니다(카드·하루 일기에 `DEMO` 표시). 호두(반려묘) 시간축은 **예시**입니다.
- 수익 금액·표본 크기·응답률·배분율 등 구체 수치는 기재하지 않습니다.
- 건강기능식품 효능·질병 치료 효능을 주장하지 않습니다.
- 공개 화면의 주체는 "쇼케이스"로 통일했습니다. 내부 도구 이름은 화면·문서에 노출하지 않습니다.
