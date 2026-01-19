# Proposed Folder Structure

```text
clinic-queue/
  README.md
  docs/
    PRD.md
    wireframes.md
    openapi.yaml
    schema.sqlite.sql
    runbook-onprem.md
  apps/
    api/                      # Node (Express/Nest) + WebSocket
      src/
        modules/
          rooms/
          tickets/
          settings/
          media/
        ws/
        db/
      Dockerfile
    web/                      # Next.js (접수/진료실/관리자)
      src/
        pages/
          desk/
          doctor/
          admin/
        components/
        lib/
      Dockerfile
    display/                  # Next.js (DID 전용, 풀스크린/저사양)
      src/
        pages/
          index.tsx
        components/
        lib/
      Dockerfile
  packages/
    shared/                   # 타입/스키마(Zod), 공통 유틸(마스킹/시간)
  infra/
    docker-compose.yml        # on-prem: api + web + display + db
    nginx/
      nginx.conf              # /api 프록시 + 캐시 + gzip
  scripts/
    seed.ts                   # 샘플 진료실/설정 시드
    migrate.ts
```
