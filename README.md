# 🍅 Tomato Clock

> **AI Agent(Claude Code)로 vibecoding한 Chrome 확장 프로그램 뽀모도로 타이머**

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-v1.0.7-red?logo=google-chrome)](https://chromewebstore.google.com/detail/tomato-clock/lmkhomflppjilljlbkpfoockmglobljl?pli=1)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Vibecoded with Claude](https://img.shields.io/badge/Vibecoded%20with-Claude%20Code-orange)](https://claude.ai/code)

---

## 설치

**[→ Chrome Web Store에서 설치하기](https://chromewebstore.google.com/detail/tomato-clock/lmkhomflppjilljlbkpfoockmglobljl?pli=1)**

---

## 개요

Tomato Clock은 집중력 향상을 위한 뽀모도로 타이머 Chrome 확장 프로그램입니다.  
**코드 한 줄도 직접 작성하지 않고**, Claude Code(AI Agent)와의 대화만으로 설계부터 구현, 배포까지 완성한 vibecoding 프로젝트입니다.

---

## 주요 기능

| 탭 | 기능 |
|---|---|
| ⏱ **타이머** | SVG 다이얼 UI, 집중/짧은 휴식/긴 휴식 자동 전환 |
| ✅ **할일** | 할일 생성(예상 뽀모도로 설정), 템플릿 저장, 완료 처리 |
| 📊 **통계** | 주간 바 차트, 월간 캘린더 히트맵, 오늘 집중 시간 |
| ⚙️ **설정** | 집중/휴식 시간 조절, 자동 시작, 일일 목표 설정 |

**+ 팝업이 닫혀 있어도 타이머 동작** (Service Worker + Chrome Alarms)  
**+ 타이머 완료 시 시스템 알림** (Chrome Notifications)

---

## 기술 스택

- **Vanilla JS** (ES Modules, 프레임워크 없음)
- **Chrome Extension Manifest V3**
- **chrome.storage.local** — 데이터 영속성
- **chrome.alarms** — 백그라운드 타이머
- **chrome.notifications** — 시스템 알림
- **Jest** — 단위 테스트

---

## 프로젝트 구조

```
tomato-clock/
├── manifest.json         # Chrome 확장 설정
├── popup.html            # 진입점 HTML
├── popup.css             # 전체 스타일
├── background.js         # Service Worker (백그라운드 타이머)
├── js/
│   ├── storage.js        # chrome.storage 래퍼
│   ├── timer.js          # 타이머 상태 머신
│   ├── tasks.js          # 할일 CRUD
│   ├── stats.js          # 통계 로깅
│   ├── settings.js       # 설정 관리
│   ├── dial.js           # SVG 다이얼 지오메트리
│   └── ui/               # 탭별 UI 렌더링
│       ├── nav.js
│       ├── timer-tab.js
│       ├── todo-tab.js
│       ├── add-task.js
│       ├── stats-tab.js
│       └── settings-tab.js
└── tests/                # Jest 단위 테스트
```

---

## Vibecoding 방식 — AI Agent로 만들기

### 개발 흐름

이 프로젝트는 **Claude Code CLI**를 이용한 vibecoding으로 제작됐습니다.  
직접 코드를 작성하는 대신, AI와 대화하며 원하는 기능을 설명하고 AI가 설계·구현·디버깅을 담당했습니다.

```
1. "Chrome 확장 프로그램으로 뽀모도로 타이머 만들어줘"
        ↓
2. AI가 전체 아키텍처 설계 (모듈 분리, 상태 관리 방식)
        ↓
3. 탭별로 기능 추가 요청 ("통계 탭에 캘린더 뷰 추가해줘")
        ↓
4. 버그 발견 → 증상 설명 → AI가 원인 파악 및 수정
        ↓
5. Chrome Web Store 배포 (설명문, 개인정보처리방침까지 AI 작성)
```

### 실제로 효과적이었던 패턴들

**1. 아키텍처 먼저, 구현은 나중에**  
처음부터 "만들어줘"가 아니라 "어떻게 설계하면 좋을지 먼저 알려줘"로 시작.  
AI가 `storage → timer → tasks → ui` 레이어 분리를 먼저 설계하고, 이후 구현이 일관성을 유지했습니다.

**2. 기능 단위 이터레이션**  
탭 하나씩, 기능 하나씩 완성하면서 진행.  
"타이머 탭 완성" → "할일 탭 추가" → "통계 탭 추가" 순서로, 한 번에 전체를 요청하지 않았습니다.

**3. 의도를 설명하고, 구현은 AI에게**  
"이화여대 색상 테마로, 따뜻하고 미니멀한 느낌" → AI가 CSS 변수 체계 설계  
"팝업이 닫혀도 타이머가 계속 돌아야 해" → AI가 Service Worker + chrome.alarms 구조 제안

**4. 버그는 증상으로 설명**  
"타이머 다이얼이 거꾸로 돌아"처럼 현상을 말하면 AI가 원인(`dial.js`의 각도 계산 방향)까지 찾아서 수정.

**5. 코드 외 작업도 AI와 함께**  
Jest 테스트 코드, Chrome Web Store 설명문, 개인정보처리방침(Privacy Policy) 작성까지 모두 AI에게 위임.

**6. git을 세이프티 넷으로**  
기능 브랜치(`feat/FE/*`)를 적극 활용해 실험을 두려워하지 않음.  
실제로 로컬 디스크가 전부 날아갔을 때도 remote 브랜치와 Chrome Web Store `.crx` 파일로 전체 복구 가능했습니다.

---

## AI Agent 활용 청사진 — 다음 단계

vibecoding을 통해 배운 것들을 바탕으로, 앞으로 AI Agent를 더 효율적으로 쓰기 위한 방향입니다.

### Level 1 — 지금 하는 것 (완료)
- [x] 기능 구현을 AI에게 위임
- [x] 버그 디버깅을 AI와 함께
- [x] 테스트/문서도 AI 작성
- [x] 배포 작업(스토어 설명, 정책 문서) AI 활용

### Level 2 — 자동화 고도화 (다음 목표)
- [ ] **Claude Code Hooks 설정** — 파일 저장 시 자동 lint/test 실행, 커밋 전 자동 코드 리뷰
- [ ] **Scheduled Agent** — 주기적으로 Chrome Web Store 리뷰 모니터링, 크래시 리포트 요약
- [ ] **AI 코드 리뷰 자동화** — PR 열리면 Claude가 자동으로 버그/보안 취약점 코멘트

### Level 3 — 멀티 에이전트 워크플로 (청사진)
- [ ] **기획 Agent** → 사용자 리뷰 분석해서 다음 기능 우선순위 제안
- [ ] **구현 Agent** → 기능 브랜치에서 코드 작성
- [ ] **QA Agent** → 구현된 코드 검증 및 엣지케이스 테스트
- [ ] **배포 Agent** → 스토어 업데이트 설명문 작성, 버전 bump, 릴리즈 노트 생성

> 사람의 역할은 **의사결정과 방향 설정**만. 실행은 Agent 체인이 담당하는 구조.

---

## 제품 로드맵

현재 v1.0.7 기준으로 추가할 기능들:

**v1.1 — 완성도**
- [ ] **소리 알림** — 타이머 완료 시 사운드 재생 (`settings.js`에 `sound` 옵션 이미 있음, UI 연결 필요)
- [ ] **일일 목표 진행률** — `dailyGoal` 설정값 활용한 오늘 목표 달성 UI
- [ ] **할일 히스토리** — 완료 할일을 날짜별로 영속 보관

**v1.2 — 확장**
- [ ] **통계 내보내기** — CSV/JSON export
- [ ] **다크 모드** — CSS 변수 구조가 이미 갖춰져 있어 적용 용이
- [ ] **멀티 프로파일** — 업무용/공부용 세션 분리

**v2.0 — 플랫폼**
- [ ] **Firefox 포팅** — Manifest V3 기반이라 변경 최소화
- [ ] **데이터 동기화** — Chrome 계정 간 설정/통계 sync (`chrome.storage.sync` 전환)
- [ ] **웹 대시보드** — 장기 통계 시각화 (월/연간 리포트)

---

## 로컬 설치 방법

### Chrome에서 직접 로드

1. 이 레포를 클론합니다
   ```bash
   git clone https://github.com/j-sindol/tomato-clock.git
   ```
2. Chrome에서 `chrome://extensions` 열기
3. **개발자 모드** 활성화
4. **압축해제된 확장 프로그램을 로드합니다** 클릭
5. 클론한 폴더 선택

### 테스트 실행

```bash
npm install
npm test
```

---

## 라이선스

MIT

---

*Vibecoded with [Claude Code](https://claude.ai/code) — 신돌*
