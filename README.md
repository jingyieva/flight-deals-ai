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
### 2. Start Web App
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
├─ .env.example              # 範例環境變數
├─ pnpm-workspace.yaml       # workspace 設定
├─ package.json              # root scripts
├─ README.md
└─ vercel.json               # 部署 & cron job 設定
```
---

## Scripts

```bash
# Web scripts
pnpm dev             # Next.js 開發模式 
pnpm build && pnpm start 
pnpm -C apps/web test
```

---

## Troubleshooting

### Tailwind 樣式未生效

- 確認 `apps/web/postcss.config.mjs` 存在
- 重啟 `pnpm dev`。
