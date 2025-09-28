# Prisma Monorepo Cheat Sheet

## 基本指令
```bash
# 產生 Prisma Client
pnpm db:generate

# 執行 migration (初始/更新)
pnpm db:migrate --name <migration_name>

# 開啟 Prisma Studio
pnpm db:studio
```

---

## 目錄結構
```
flight-deals-ai/
├─ apps/
│  └─ web/              # Next.js 前端
└─ packages/
   └─ database/         # Prisma schema + client
      ├─ prisma/        # schema.prisma & migrations
      ├─ src/           # client.ts, index.ts
      └─ generated/     # prisma generate 輸出
```

---

## 差異比較

### 初始做法
- **schema** → `packages/database/prisma/schema.prisma`
- **client** → `packages/database/generated`
- **apps/web** 透過 `import { prisma } from "database"`

### 官方建議做法
- **schema + client** → 全部在 `packages/database`
- 其他 app (e.g. web, api) 直接 import

---

## 常見錯誤排查

### 1. `Could not resolve @prisma/client`
- 確認 `@prisma/client` 安裝在 **apps/web**
- 或改用官方配置：client 由 `packages/database` 暴露

### 2. `P1002: Database server timed out`
- 通常是 **前一個 migrate / Studio 佔著鎖**
- 解法：
  ```bash
  docker restart flightdb
  ```
  或
  ```bash
  docker exec -it flightdb psql -U fduser -d flight_deals     -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='flight_deals' AND pid <> pg_backend_pid();"
  ```

### 3. Prisma Studio 空白頁
- 確認有跑 `pnpm db:generate`
- 確保 client 存在於 `packages/database/generated`

---
