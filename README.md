# Flight Deals AI

- 一個基於 Next.js 15、Tailwind 4、Prisma、Resend、OpenAI 的航班票價彙整與電子報範例專案。
- 採用 Monorepo 專案，包含：
  - apps/web → Next.js 前端
  - packages/database → Prisma schema + client
- 需求環境：
  - Node 22+
  - pnpm 9+
  - Docker or Podman（或本機 PostgreSQL）

## Getting Started
### 1. Clone & Install
```bash
# clone
git clone https://github.com/jingyieva/flight-deals-ai.git
# enter into dir and install
cd flight-deals-ai 
pnpm install
```

### 2. Start Database (Docker)
若本機無 Postgres，可透過 Docker 快速啟動：
```bash
docker run --name flightdb \
-e POSTGRES_USER=fduser \
-e POSTGRES_PASSWORD='fduser!@#' \
-e POSTGRES_DB=flight_deals \
-p 5432:5432 \
-d postgres:16
```
> 若已安裝本機 Postgres，可跳過這步並自行提供連線字串。

### 3. Configure Environment
在 `packages/database/.env` 建立設定：

```env
DATABASE_URL="postgresql://fduser:fduser%21%40%23@localhost:5432/flight_deals?schema=public"
```

> 注意：密碼中的 `!@#` 需做 URL encode → `%21%40%23`

根目錄 `.env.example` 可複製為 `.env`，填入第三方服務金鑰（若暫時不需可留空）。

### 4. Run Migrations & Generate Client
根據情境分成兩種：

#### **A. 新開發者（專案已存在 migration）**

只需套用既有 migration 並產生 client：

```bash
pnpm db:migrate 
pnpm db:generate
```
這會將資料庫更新到現有 `packages/database/prisma/migrations/` 定義的最新狀態。

#### **B. Schema 有修改（需建立新的 migration）**

當你修改了 `packages/database/prisma/schema.prisma`，需要建立並命名新的 migration：

```bash
pnpm db:migrate --name {add_new_field} 
pnpm db:generate
```

這會新增一個 migration 資料夾並同步資料庫。

### 5. Open Prisma Studio (optional)
```bash
pnpm db:studio
```

應可看到 `Deal / Route / Snapshot / Subscriber` 四張表。

![](docs/prisma_studio.png)

### 6. Start Web App
```bash
pnpm dev
```

開啟 [http://localhost:3000](http://localhost:3000)。

---

## Project Structure
```bash
flight-deals-ai/
├─ apps/
│  └─ web/                   # Next.js 前端應用
│     ├─ app/                # App Router pages & routes
│     │  ├─ (site)/          # 網站主要頁面群組
│     │  │  ├─ page.tsx      # 首頁
│     │  │  ├─ deals/        # 划算航班列表
│     │  │  └─ subscribe/    # 訂閱頁面
│     │  ├─ api/             # API routes
│     │  │  ├─ deals/route.ts
│     │  │  ├─ newsletter/route.ts
│     │  │  └─ chat/route.ts
│     │  ├─ layout.tsx
│     │  └─ globals.css
│     ├─ components/         # 共用 React components
│     ├─ lib/                # 前端輔助程式 (AI, email, deals utils)
│     ├─ emails/             # 電子報樣板
│     ├─ tests/              # 單元測試
│     ├─ tailwind.config.ts
│     ├─ postcss.config.mjs
│     └─ package.json
│
├─ packages/
│  └─ database/              # Prisma schema 與 client
│     ├─ prisma/
│     │  └─ schema.prisma
│     ├─ generated/          # Prisma Client 輸出 (db:generate)
│     ├─ .env                # DATABASE_URL
│     └─ package.json
│
├─ .env.example              # 範例環境變數
├─ pnpm-workspace.yaml       # workspace 設定
├─ package.json              # root scripts
├─ README.md
└─ vercel.json               # 部署 & cron job 設定
```
---

## Scripts

```bash
# Database scripts
pnpm db:migrate      # 執行 migration 
pnpm db:generate     # 產生 Prisma Client 
pnpm db:studio       # 打開 Prisma Studio  

# Web scripts
pnpm dev             # Next.js 開發模式 
pnpm build && pnpm start 
pnpm -C apps/web test
```

---

## Troubleshooting

### P1002: Database server was reached but timed out

- 確認 Postgres 容器有在跑：`docker ps`
- 若 migrate 被卡住，可關掉 Prisma Studio & web server，再執行：
  ```bash
  docker restart flightdb
  ```
- 或強制解除鎖定： 
  ```bash
  docker exec -it flightdb \   
    psql -U fduser -d flight_deals \  
      -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='flight_deals' AND pid <> pg_backend_pid();"
  ```
- 通常是前一個 migrate 或 Prisma Studio 還佔著鎖，重啟容器或殺掉連線即可。    

### Prisma Studio 啟動空白頁或報 client 錯

- 先跑 `pnpm db:generate` 確保 client 存在於 `packages/database/generated`
- 再重新啟動 Studio。
- 如果完全無法連線，請確認 Postgres 容器是否已啟動（docker ps），或連線字串是否正確。


### Tailwind 樣式未生效

- 確認 `apps/web/postcss.config.mjs` 存在
- 重啟 `pnpm dev`。


## Docs

- [Prisma Monorepo Comparison](docs/prisma-monorepo-comparison.md)  
  詳細比較「初始配置 vs 官方建議配置」，包含差異表與踩雷原因。  

- [Prisma Monorepo Cheat Sheet](docs/prisma-monorepo-cheatsheet.md)  
  開發日常速查：常用指令、常見錯誤排查。  

- [Prisma in Monorepo (docs/prisma.md)](docs/prisma.md)  
  進階章節：專案內部最佳實踐、開發者流程、FAQ。