# 🍅 Tomato Clock

> **AI Agent(Claude Code)로 vibecoding한 Chrome 확장 프로그램 뽀모도로 타이머**

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-v1.0.7-red?logo=google-chrome)](https://chromewebstore.google.com/detail/tomato-clock/lmkhomflppjilljlbkpfoockmglobljl)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Vibecoded with Claude](https://img.shields.io/badge/Vibecoded%20with-Claude%20Code-orange)](https://claude.ai/code)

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

### 어떻게 만들었나

이 프로젝트는 **Claude Code CLI**를 이용한 vibecoding으로 제작됐습니다.  
직접 코드를 작성하는 대신, AI와 대화하며 원하는 기능을 설명하고 AI가 설계·구현·디버깅을 담당했습니다.

**대략적인 흐름:**

```
1. "Chrome 확장 프로그램으로 뽀모도로 타이머 만들어줘"
        ↓
2. AI가 전체 아키텍처 설계 (모듈 분리, 상태 관리 방식)
        ↓
3. 탭별로 기능 추가 요청 ("통계 탭에 캘린더 뷰 추가해줘")
        ↓
4. 버그 발견 → 증상 설명 → AI가 원인 파악 및 수정
        ↓
5. Chrome Web Store 배포
```

### 핵심 포인트

- **디자인 의도를 말로 설명**: "이화여대 색상 테마로, 따뜻한 느낌으로" → AI가 CSS 작성
- **기능 단위로 이터레이션**: 한 번에 전체를 요청하지 않고 탭 하나씩 완성
- **AI가 테스트 코드도 작성**: 직접 Jest 테스트 작성 없이 커버리지 확보
- **배포 문서도 AI와 함께**: privacy policy, Chrome Web Store 설명문 작성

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

## 개선 방향

현재 v1.0.7 기준으로 추가하면 좋을 기능들:

- [ ] **소리 알림** — 타이머 완료 시 사운드 재생 (settings에 `sound` 옵션은 있으나 미구현)
- [ ] **일일 목표 달성 표시** — `dailyGoal` 설정값 활용한 진행률 UI
- [ ] **할일 완료 기록 영속화** — 현재 완료 할일은 당일만 표시, 날짜별 히스토리 보관
- [ ] **통계 데이터 내보내기** — CSV/JSON export
- [ ] **다크 모드** — 색상 변수 구조가 이미 갖춰져 있어 비교적 쉽게 추가 가능
- [ ] **멀티 프로파일** — 업무용/공부용 세션 분리

---

## 라이선스

MIT

---

*Vibecoded with [Claude Code](https://claude.ai/code) — 신돌*
