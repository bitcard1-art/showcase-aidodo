# showcase.aidodo.kr — SHOWCASE · AIDODO

> 나는 메모만 한다. 뒤에서 일하는 건 쇼케이스가 한다.

메모 퍼스트(memo-first) 화면 프로토타입입니다. 앞단에는 **메모 입력창 하나**만 있고,
설명은 메뉴 세 개 뒤로 숨겼습니다. 폰 홈 화면에 설치해 앱처럼 열 수 있습니다(PWA).

## 화면 구조

| 보기 | 내용 |
|---|---|
| `/#memo` (기본) | 메모 입력 1개 · 예시 칩 4개 · 음성 · 사진(데모) · "쇼케이스에 남기기" → 정리 결과 카드, 내 메모 목록(localStorage) |
| `/#money` | 메모가 돈이 되는 세 갈래 (무리 데이터 / 먼저 겪은 경험 / 판단 기록) + 하지 않는 것 |
| `/#later` | 10년 뒤 쓰임 (회고록 · 추억 앨범 · 판단 포트폴리오) + 시간축 예시 |

## 파일

```
index.html                 메모 퍼스트 랜딩 (보기 3개)
assets/styles.css          디자인 시스템 (paper/teal, Pretendard)
assets/i18n.js             KO/EN (한국어는 HTML, 영어는 사전)
assets/app.js              메모 저장·규칙 기반 정리·음성·사진·보기 전환·SW 등록
manifest.webmanifest       PWA (standalone, 아이콘 192/512 + maskable, shortcuts)
sw.js                      서비스 워커 (셸 캐시, 오프라인 열기)
assets/icons/              icon-192/512, maskable, apple-touch-icon-180, favicon-32, og-1200x630
tools/make_icons.py        아이콘·OG 이미지 생성 스크립트 (PIL)
llms.txt                   AI 어시스턴트용 사이트 명세
robots.txt / sitemap.xml   검색·AI 크롤러용
CNAME                      showcase.aidodo.kr
```

## 정리(organise) 동작 — 규칙 기반

입력 문장에서 ① 분류(생활·건강/반려동물/일·판단/가족/돈/일정/생각) ② 태그 ③ 시간축(날짜·아침/낮/저녁/밤)
④ 문장 분해(있었던 일 / 내가 한 것 / 왜 그랬나 / 다음에 볼 것)를 뽑습니다. 전부 브라우저 안에서 처리하며
외부 AI로 보내지 않습니다. 실제 서비스는 기록마다 본인이 확인해 확정하는 구조를 전제로 합니다.

## 배포

```bash
cd work/showcase-aidodo
git add -A && git commit -m "..." && git push origin main
# GitHub Pages: main / (root) → https://showcase.aidodo.kr/
```

PWA는 HTTPS에서만 설치됩니다(GitHub Pages 기본 HTTPS). `manifest.webmanifest`, `sw.js`,
아이콘이 모두 200으로 로드되는지 배포 후 확인하세요.

## 정직성 범위

- **화면 프로토타입입니다.** 메모는 서버로 전송되지 않고 브라우저 localStorage에만 남습니다.
- 정리 결과는 규칙 기반 데모이며, 호두(반려묘) 시간축은 **예시**입니다.
- 수익 금액·표본 크기·응답률·배분율 등 구체 수치는 기재하지 않습니다.
- 건강기능식품 효능·질병 치료 효능을 주장하지 않습니다.
- 공개 화면의 주체는 "쇼케이스"로 통일했습니다. 내부 도구 이름은 화면·문서에 노출하지 않습니다.
