# Prisma in Monorepo — 專案配置說明

## 為什麼要獨立 `packages/database`？
- **一致上下文**：`schema.prisma`、`migrations`、`prisma` CLI、`@prisma/client` 都在同一個 workspace。  
- **避免錯誤安裝**：不會再出現 `prisma generate` 在 root 找不到 `@prisma/client` 的狀況。  
- **重用性**：多個 app（如 web、api、worker）可共用一個 database 套件。  
- **清晰責任**：apps 只負責呼叫 `prisma`，不需要知道 schema 細節。

---

## 配置重點

### 目錄結構
```bash
packages/database/
├─ prisma/               # schema & migrations
│  ├─ schema.prisma
│  └─ migrations/        # ✔ commit (含 migration_lock.toml)
├─ generated/            # ✘ 不要 commit
├─ src/
│  ├─ client.ts          # PrismaClient 單例
│  └─ index.ts           # 對外入口 (export prisma)
└─ package.json          # 指定 exports/main/types
```

### package.json
```json
{
  "name": "database",
  "exports": {
    ".": { 
      "types": "./src/index.ts", 
      "default": "./src/index.ts" 
    },
    "./generated/*": "./generated/*"
  },
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:studio": "prisma studio"
  }
}
```

### apps/web 使用
```ts
// apps/web/lib/db.ts
export { prisma } from "database";
```

---

## 開發者流程

### 新開發者
```bash
pnpm db:migrate   # 套用現有 migrations
pnpm db:generate  # 產生 client
```

### 修改 schema 的人
```bash
# 編輯 packages/database/prisma/schema.prisma
pnpm db:migrate --name add_field
pnpm db:generate
```

> 建立 migration 時會新增 `migrations/<timestamp>_<name>` 資料夾，並更新 `migration_lock.toml` → **要 commit**。

---

## 注意事項

- **`generated/` 不要 commit**：每個人可自行 `pnpm db:generate`。  
- **`migrations/` & `migration_lock.toml` 要 commit**：確保團隊環境一致。  
- **P1002 (advisory lock timeout)**：通常是前一次 migrate 或 Studio 佔著連線 → 重啟容器或手動清掉連線即可。  
- `.env` 要放在 `packages/database/.env`，相對於 `schema.prisma`。  

---

## FAQ

### 為什麼 `db:migrate` 不需要 `--name init`？
- 新開發者只要跑 `pnpm db:migrate`，會自動套用既有 migrations。  
- 只有在 **schema 有新變更** 時才需要 `--name <變更名稱>` 來建立新 migration。  

### Studio 開不起來？
- 確認 DB 容器已啟動：`docker ps`  
- 先跑 `pnpm db:generate` 確保 client 存在。  
