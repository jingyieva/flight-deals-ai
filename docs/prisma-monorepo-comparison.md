# Prisma in pnpm Monorepo --- 兩種做法的完整對照

## A. 我們一開始的做法（App-local / 混合式）

### 目標

在 `apps/web` 內直接使用 Prisma Client，schema 放在 repo
根或其他目錄，用 root script 透過 `--dir` 指到 web。

### 典型步驟

1)  根目錄保留 `prisma/schema.prisma`。\

2)  在 **apps/web** 安裝：

    -   `@prisma/client`（dep）

3)  在 **root** 安裝：

    -   `prisma`（devDep）\

4)  root scripts 嘗試透過 `--dir` 進入 web 套件執行：

    ``` json
    {
      "scripts": {
        "db:generate": "pnpm --dir apps/web exec prisma generate --schema ../../prisma/schema.prisma",
        "db:migrate":  "pnpm --dir apps/web exec prisma migrate dev --schema ../../prisma/schema.prisma"
      }
    }
    ```

5)  `apps/web/lib/db.ts` 直接 new PrismaClient 或從某處 import。

### 遇到的問題 & 現象

-   `prisma generate`/`migrate` 有時在 **root** 被執行或解析，出現：
    -   `Error: Command failed: pnpm add @prisma/client@...`\
    -   或 `Could not resolve @prisma/client`\
        → Prisma 會在「**當前套件**」找
        `@prisma/client`，找不到就嘗試安裝；一旦
        CWD/套件定位不一致，就會想在**錯的套件**安裝，導致錯誤。
-   `pnpm -w --filter @apps/web`/`--dir`
    有時仍不穩（CI、本機環境差），讓 Prisma 判斷目前套件失敗。
-   Studio/測試可跑，但流程脆弱，一遇到環境差異就需要手動切目錄執行。

### 核心原因

-   **Prisma 的 generate/migrate
    以「當前套件」為單位工作**（期待在該套件 `package.json` 中能找到
    `@prisma/client`、`prisma` 等資訊）。\
-   我們把 schema 放 root、`prisma` 在 root、`@prisma/client` 在
    web，再用 `--dir` 指來指去 → 角色混雜、CWD 不一致，導致 Prisma
    的「就地安裝/解析」邏輯容易誤判。

------------------------------------------------------------------------

## B. 官方建議做法（**Dedicated package** / packages/database）

### 目標

把資料層抽成獨立 workspace（`packages/database`）： -
schema、migrations、`@prisma/client`、`prisma` 都在 **同一個套件**。 -
其他 app（`apps/web`）只依賴 `database` 套件輸出的 Prisma Client/單例。

### 目錄結構（重點）

    packages/
      database/
        prisma/
          schema.prisma
          migrations/             # ✔ commit
          migration_lock.toml     # ✔ commit（官方建議）
        generated/                # ✘ 不要 commit
        src/
          client.ts               # PrismaClient 單例
          index.ts                # public entry (re-export + prisma)
        package.json              # exports/main/types 正確指到 src/index.ts

### 關鍵設定

-   `packages/database/package.json`

    ``` json
    {
      "name": "database",
      "type": "module",
      "dependencies": { "@prisma/client": "6.16.2" },
      "devDependencies": { "prisma": "6.16.2" },
      "exports": {
        ".": { "types": "./src/index.ts", "default": "./src/index.ts" },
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

-   `packages/database/src/client.ts`

    ``` ts
    import { PrismaClient } from "../generated/client";

    declare global {
      var __prisma: PrismaClient | undefined;
    }

    export const prisma = global.__prisma ?? new PrismaClient();
    if (process.env.NODE_ENV !== "production") global.__prisma = prisma;
    ```

-   `packages/database/src/index.ts`

    ``` ts
    export * from "../generated/client"; // 型別等
    export { prisma } from "./client";   // 單例
    ```

-   **apps/web** 使用：

    ``` ts
    // apps/web/lib/db.ts
    export { prisma } from "database";
    ```

-   **root scripts**（清楚落在「database 套件」執行）：

    ``` json
    {
      "scripts": {
        "db:generate": "pnpm -w --filter database run db:generate",
        "db:migrate":  "pnpm -w --filter database run db:migrate",
        "db:studio":   "pnpm -w --filter database run db:studio"
      }
    }
    ```

### 連帶配套

-   `.env` 放在 `packages/database/.env`（相對於 `schema.prisma`）。

-   `.gitignore`（放根目錄）：

    ``` gitignore
    /packages/database/generated/
    ```

    > **保留** `packages/database/prisma/migrations/` &
    > `migration_lock.toml` 進版控（官方建議）。

------------------------------------------------------------------------

## 兩種做法的**差異表**


| 面向                          | 我們一開始的做法（混合）       | 官方做法（packages/database）               |
| --------------------------- | ------------------ | ------------------------------------- |
| schema 位置                   | root 或其他           | **packages/database/prisma**          |
| `prisma` / `@prisma/client` | 分散在 root / apps    | **都在 packages/database**              |
| generate/migrate 執行點        | root 透過 `--dir` 指定 | **在 database 套件內執行**                  |
| `DATABASE_URL`              | root 或 apps        | **packages/database/.env**            |
| apps 使用                     | 直接 new 或相對 import  | **import { prisma } from "database"** |
| migrations 版本控              | 易漏                 | **清楚保留（含 migration_lock.toml）**       |
| 失敗風險                        | CWD 不一致、安裝錯包       | **低（上下文穩定）**                          |
| 可重用性                        | 差                  | **高（database 可供多 app 重用）**            |



------------------------------------------------------------------------

## 原始作法遇到的坑 & 原因

1.  **`pnpm add @prisma/client` 被自動觸發**
    -   因為 Prisma 以「當前套件」為單位工作；當 `generate` 在 root
        被解析時，它找不到 `@prisma/client` 就嘗試安裝在 root。\
    -   **解法**：把 generate/migrate 固定在 `packages/database`
        套件內執行（官方模式）。
2.  **Vitest 找不到 `database` 套件入口**
    -   `packages/database/package.json` 缺少 `exports/main/types`。\
    -   **解法**：將入口指向 `src/index.ts`，並（可選）暴露
        `./generated/*`。
3.  **Prisma Studio 一片空白 / client 錯誤**
    -   尚未 `db:generate`、或 DB 沒起來、或 `DATABASE_URL` 指錯位置。\
    -   **解法**：`pnpm db:generate`、確認 Docker 容器在跑、`.env` 放
        `packages/database/.env`。
4.  **P1002 advisory lock timeout**
    -   先前 `migrate`/`studio` 佔著連線。\
    -   **解法**：關掉 Studio / dev
        server，`docker restart flightdb`，或手動
        `pg_terminate_backend`。
5.  **是否要 commit `generated/` 與 `migration_lock.toml`**
    -   `generated/`：**不要**（build artifact，可 `prisma generate`
        重建）。\
    -   `migration_lock.toml`：**要**（官方建議，保證 provider 一致）。

------------------------------------------------------------------------

## 建議結論（長期維護 / 多人協作）

-   採用 **官方模式（packages/database）**：穩定、清晰、可重用。\
-   Apps 透過 `database` 套件的 public entry 使用 `prisma`，不要直接碰
    schema 路徑。\
-   在 README 清楚區分：
    -   「**新開發者**」→ `pnpm db:migrate` + `pnpm db:generate`\
    -   「**修改 schema 的人**」→ `pnpm db:migrate --name <change>` +
        `pnpm db:generate`\
-   `.gitignore` 忽略 `packages/database/generated/`，**保留**
    `migrations/` & `migration_lock.toml`。
