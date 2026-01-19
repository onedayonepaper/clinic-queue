# Clinic Queue System

병원 대기 호출 시스템 - 접수, 진료실, 대기실 DID를 통합한 온프레미스 솔루션

## 기능

- **접수 (원무과)**: 대기자 추가/삭제/보류/복귀, 순서 관리, 메모(내부용)
- **진료실**: 다음 호출/재호출/진료중/완료, 부재 상태 토글
- **대기실 DID**: 순번/마스킹 이름/시간 표시, 호출 팝업, 음성 안내, 영상 동시 송출
- **실시간 동기화**: WebSocket으로 모든 화면 즉시 갱신

## 설치 방법

### 온프레미스 (Docker Compose)

1. **Docker 설치**: [Docker Desktop](https://www.docker.com/products/docker-desktop/) 설치

2. **프로젝트 클론/다운로드**

3. **시작 스크립트 실행**:
```bash
cd clinic-queue
chmod +x scripts/start.sh
./scripts/start.sh
```

4. **접속**:
   - 접수/진료실/관리자: http://localhost:3000
   - 대기실 DID: http://localhost:3001 (전체화면 권장)
   - API: http://localhost:8080

5. **기본 로그인**:
   - 스태프: `staff1234`
   - 관리자: `admin1234`

### 로컬 개발

1. **의존성 설치**:
```bash
cd clinic-queue
cd packages/shared && npm install && npm run build && cd ../..
cd apps/api && npm install && cd ../..
cd apps/web && npm install && cd ../..
cd apps/display && npm install && cd ../..
```

2. **API 서버 시작**:
```bash
cd apps/api
npm run dev
```

3. **Web 앱 시작**:
```bash
cd apps/web
npm run dev
```

4. **Display 앱 시작**:
```bash
cd apps/display
npm run dev
```

## 사용 방법

### 초기 설정

1. **관리자 페이지** (`http://localhost:3000/admin`):
   - 음성 안내 멘트 설정
   - 병원 정보 확인

### 운영

1. **접수 PC** (`http://localhost:3000/desk`):
   - 대기자 추가 (마스킹 이름 입력)
   - 보류/복귀/삭제 관리

2. **진료실 PC** (`http://localhost:3000/doctor`):
   - 다음 호출 버튼 클릭
   - 진료중/완료 상태 변경

3. **대기실 TV/모니터** (`http://localhost:3001`):
   - URL 파라미터로 진료실 지정: `?room=진료실ID`
   - 전체화면 모드 (F11)

## 기술 스택

- **백엔드**: Node.js + Express + WebSocket + SQLite (better-sqlite3)
- **프론트엔드**: Next.js + TypeScript + Tailwind CSS
- **데이터베이스**: SQLite (파일 기반, 별도 DB 불필요)
- **컨테이너**: Docker + Docker Compose

## 폴더 구조

```
clinic-queue/
├── apps/
│   ├── api/          # Node.js + WebSocket 서버
│   ├── web/          # Next.js (접수/진료실/관리자)
│   └── display/      # Next.js (대기실 DID)
├── packages/
│   └── shared/       # 공통 타입/유틸리티
├── infra/
│   ├── docker-compose.yml
│   └── nginx/
├── scripts/
│   ├── build.sh
│   └── start.sh
└── docs/
```

## API 명세

### 티켓 (대기표)

- `POST /api/tickets` - 대기표 생성
- `GET /api/tickets?roomId={roomId}&status={status}` - 목록 조회
- `PATCH /api/tickets/{id}` - 수정
- `POST /api/tickets/{id}/call` - 호출
- `POST /api/tickets/{id}/hold` - 보류
- `POST /api/tickets/{id}/resume` - 복귀
- `POST /api/tickets/{id}/done` - 완료
- `POST /api/tickets/{id}/cancel` - 취소

### 진료실

- `GET /api/rooms?clinicId={clinicId}` - 목록 조회
- `POST /api/rooms/{id}/presence` - 상태 변경 (부재/진료중)

### 설정

- `GET /api/settings/{clinicId}` - 조회
- `PATCH /api/settings/{clinicId}` - 수정

## WebSocket 이벤트

- `ticket.created` - 대기표 생성
- `ticket.called` - 호출됨 (팝업 + 음성)
- `room.presence.updated` - 진료실 상태 변경
- `display.playlist.updated` - DID 플레이리스트 변경

## Demo IDs
- Clinic: `00000000-0000-4000-8000-000000000001`
- Room 1: `00000000-0000-4000-8000-000000000101`
- Room 2: `00000000-0000-4000-8000-000000000102`

## 라이선스

MIT
