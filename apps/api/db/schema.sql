-- Clinic Queue System - SQLite Schema
-- Convert PostgreSQL schema to SQLite-compatible format

-- clinics: 병원/지점
CREATE TABLE IF NOT EXISTS clinics (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Seoul',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- rooms: 진료실/창구
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  clinic_id TEXT NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  presence TEXT NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE | AWAY
  presence_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_rooms_clinic_id ON rooms(clinic_id);

-- day_sequences: "당일 순번 발급"을 위한 테이블
CREATE TABLE IF NOT EXISTS day_sequences (
  clinic_id TEXT NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  ymd TEXT NOT NULL, -- YYYYMMDD
  last_no INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (clinic_id, room_id, ymd)
);

-- tickets: 대기표
CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  clinic_id TEXT NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,

  ymd TEXT NOT NULL, -- YYYYMMDD
  ticket_no INTEGER NOT NULL, -- 1,2,3...
  ticket_code TEXT NOT NULL, -- 화면표시용: 001, 002...

  masked_name TEXT NOT NULL, -- DID 표시용: "홍*동"
  full_name TEXT, -- 음성 호출용(옵션)

  memo_private TEXT, -- 접수/진료실만 (DID 노출 X)

  status TEXT NOT NULL DEFAULT 'WAITING', -- WAITING|CALLED|IN_SERVICE|HOLD|DONE|CANCELED
  priority INTEGER NOT NULL DEFAULT 0, -- 우선순위(높을수록 먼저)

  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  called_at TEXT,
  done_at TEXT,

  UNIQUE(clinic_id, room_id, ymd, ticket_no)
);
CREATE INDEX IF NOT EXISTS idx_tickets_room_status ON tickets(room_id, status, priority DESC, ticket_no ASC);
CREATE INDEX IF NOT EXISTS idx_tickets_room_created ON tickets(room_id, created_at);

-- ticket_events: 감사/재호출 기록
CREATE TABLE IF NOT EXISTS ticket_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id TEXT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- CREATED|CALLED|RECALLED|HOLD|RESUME|DONE|CANCELED
  payload TEXT NOT NULL DEFAULT '{}', -- JSON string
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ticket_events_ticket_id ON ticket_events(ticket_id);

-- settings: 병원 설정(멘트 템플릿/테마 등)
CREATE TABLE IF NOT EXISTS settings (
  clinic_id TEXT PRIMARY KEY REFERENCES clinics(id) ON DELETE CASCADE,
  tts_enabled INTEGER NOT NULL DEFAULT 1,
  tts_template TEXT NOT NULL DEFAULT '{name}님 {room}으로 들어와 주세요',
  display_theme TEXT NOT NULL DEFAULT '{}'
);

-- media_items: DID 영상/이미지
CREATE TABLE IF NOT EXISTS media_items (
  id TEXT PRIMARY KEY,
  clinic_id TEXT NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  kind TEXT NOT NULL, -- IMAGE|VIDEO|YOUTUBE|URL
  title TEXT,
  src TEXT NOT NULL,
  duration_s INTEGER, -- 이미지/URL 표시 시간
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_media_items_clinic_id ON media_items(clinic_id);

-- media_playlist_items: 플레이리스트 순서
CREATE TABLE IF NOT EXISTS media_playlist_items (
  clinic_id TEXT NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  room_id TEXT, -- null이면 병원 공통
  sort_no INTEGER NOT NULL,
  media_id TEXT NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  PRIMARY KEY (clinic_id, room_id, sort_no)
);
