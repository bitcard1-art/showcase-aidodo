# showcase.aidodo.kr — SHOWCASE · AIDODO

생애 판단 쇼케이스 프로토타입. AI가 지식을 대신하는 시대에 남는 것은 **판단과 과정**이라는 문제의식에서,
두 개의 기록 트랙을 한 화면에 담았습니다.

| 트랙 | 기록 | 쓰이는 곳 |
|---|---|---|
| **TRACK A · 커리어** | 알바·동아리·프로젝트·인턴의 결정(상황·결정·이유·결과) | PPR 태그 + TRACE 해시 쇼케이스 → 기업 우선인재 매칭, 본인 PANC 학습 자산 |
| **TRACK B · 생활·건강** | 아침 식사·복용 약·영양제·건기식·수면·컨디션(30초) | 동의 기반 완전 비식별 코호트 → 제약·건기식 시범 리서치, 참여자 리워드·루틴 리포트 |

## 화면 구성

```
index.html                 랜딩 (히어로 → 두 트랙 → 왜 기록인가 → 기록 체험 → 인재 쇼케이스·시간축 → 기업 매칭 → 생활·건강 데이터·코호트 설문 → 작동 방식 → 시작)
assets/styles.css          디자인 시스템 (teal/ink/gold, Pretendard, 1180px)
assets/i18n.js             KO/EN 토글 (한국어 원문은 HTML에, EN 사전으로 교체)
assets/app.js              기록 체험기 · 코호트 태그 · 기업 매칭 · 코호트 설문 · 초간편 입력 데모
llms.txt                   AI 어시스턴트·기업 리서치 담당자용 사이트 명세 (프로토타입 고지 포함)
robots.txt / sitemap.xml   검색·AI 크롤러용
CNAME                      showcase.aidodo.kr
screenshots/               로컬 검증 스크린샷 (데스크톱 1440 · 모바일 390, KO/EN)
```

## 배포 (아침에 저장소를 만든 뒤)

```bash
# 1) GitHub에서 bitcard1-art/showcase-aidodo 저장소 생성 (README 없이)
cd work/showcase-aidodo
git remote add origin git@github.com:bitcard1-art/showcase-aidodo.git
git push -u origin main

# 2) Settings → Pages → Source: Deploy from a branch / Branch: main / (root)
# 3) 아이네임즈 DNS: CNAME 레코드  showcase → bitcard1-art.github.io
# 4) 인증서 발급 후 https://showcase.aidodo.kr/ 확인
```

## 이 페이지의 정직성 범위

- **화면 프로토타입입니다.** 입력값은 서버로 전송되지 않고, 만든 카드는 브라우저에만 남습니다.
- TRACE 해시는 브라우저에서 계산한 예시입니다. 실제 서비스는 서버 원장 + 서명으로 봉인합니다.
- 샘플 인재 4명, 시간축(반려묘) 사례, 리서치 카드 2건은 모두 **예시 인물·예시 데이터**입니다.
- 코호트 규모·응답률 등 구체 수치는 기재하지 않았습니다(가짜 수치 금지).
- 건강기능식품 효능·질병 치료 효능을 주장하지 않습니다. 개인정보 처리방침·가명/익명 처리 기준·기업 계약 조건은 정식 출시 전 확정 대상으로 명시했습니다.

## 검증 결과 (2026-12-12, 로컬 HTTP + Chromium)

- 데스크톱 1440: 가로 오버플로 없음(scrollWidth 1440 = clientWidth), KO/EN 모두
- 모바일 390×844: 가로 오버플로 없음(390 = 390), KO/EN 모두
- 헤더 1180·1280·1440에서 내비게이션 겹침 없음, 1024 이하에서 내비 숨김
- 기록 체험: 시나리오 4종 전환, 생활 시나리오 코호트 태그 6종 생성("50대 · 여성 / 오메가3 / 유산균 / 혈압약 / 아침 식사 / 병용군"), 카드 만들기 → TRACE 봉인 상태·해시 갱신
- 초간편 입력: 키워드 → 4칸 자동 정리, 음성(미지원 환경에서는 예시 문장) → 4칸 정리, 감정 태그 자동 인식
- 기업 매칭: 위기 대응 + 고객 중심 선택 시 4건 정렬, 순위·일치도 표시
- 코호트 설문: 대상 코호트·목적·질문 변경 시 응답자 화면 즉시 반영, 발송 흐름 5단계 표시(데모 고지)
- 콘솔 오류 없음
