# Vibecode-01 运行手册

这份文档用于在一台新电脑上快速启动项目。适合让 AI 代理先按步骤执行一遍，然后用户直接打开浏览器使用。

## 1. 环境要求

- Node.js 20.19+，推荐 Node.js 22 或 24
- npm
- git
- 能访问 GitHub

知识库同步依赖 `git clone`，所以新电脑必须能在命令行运行：

```bash
git --version
```

## 2. 安装依赖

在仓库根目录分别安装后端和前端依赖：

```bash
cd backend
npm install
npm run db:generate

cd ../frontend
npm install
```

## 3. 初始化本地数据库

数据库使用 SQLite，本地文件不会提交到 Git。每台电脑都需要生成自己的 `backend/prisma/dev.db`。

### Windows PowerShell

```powershell
cd backend
$env:DATABASE_URL = "file:./dev.db"
npx prisma migrate dev
```

### macOS / Linux

```bash
cd backend
DATABASE_URL="file:./dev.db" npx prisma migrate dev
```

如果 Prisma schema engine 在某些 Windows 环境中报空泛的 `Schema engine error`，可以用 Python 标准库执行迁移 SQL：

```powershell
cd backend
@'
import sqlite3
from pathlib import Path

root = Path.cwd()
db = root / "prisma" / "dev.db"
conn = sqlite3.connect(db)
try:
    for migration in sorted((root / "prisma" / "migrations").glob("*/migration.sql")):
        conn.executescript(migration.read_text(encoding="utf-8"))
    conn.commit()
    print(f"created {db}")
finally:
    conn.close()
'@ | python -
```

## 4. 启动后端

默认后端端口是 `3001`。

### Windows PowerShell

```powershell
cd backend
$env:DATABASE_URL = "file:./dev.db"
npm run dev
```

### macOS / Linux

```bash
cd backend
DATABASE_URL="file:./dev.db" npm run dev
```

如果 `3001` 被占用，可以换端口，例如 `3002`：

```powershell
cd backend
$env:DATABASE_URL = "file:./dev.db"
$env:PORT = "3002"
npm run dev
```

## 5. 启动前端

默认前端端口是 `5173`，并代理 `/api` 到 `http://localhost:3001`。

```bash
cd frontend
npm run dev
```

如果后端换成了 `3002`，启动前端时指定 `BACKEND_URL`：

### Windows PowerShell

```powershell
cd frontend
$env:BACKEND_URL = "http://localhost:3002"
npm run dev -- --port 5174
```

### macOS / Linux

```bash
cd frontend
BACKEND_URL="http://localhost:3002" npm run dev -- --port 5174
```

## 6. 首次使用

1. 打开前端页面，例如 `http://localhost:5173`
2. 注册一个本地账号
3. 登录后进入 Dashboard
4. 打开 `Obsidian 知识库`
5. 点击 `同步 GitHub`

同步会从下面的仓库拉取 Markdown vault：

```txt
https://github.com/xwm1782379277/knowledge-vault
```

同步结果会写入本地 SQLite 数据库。不同电脑之间不会共享用户账号和同步数据，需要各自注册和同步。

## 7. 验证命令

后端构建：

```bash
cd backend
npm run build
```

前端构建：

```bash
cd frontend
npm run build
```

健康检查：

```bash
curl http://localhost:3001/api/health
```

预期返回：

```json
{"status":"ok"}
```

## 8. 不要提交的文件

以下文件是本地运行产物，不要提交到 Git：

- `node_modules/`
- `dist/`
- `.env`
- `.env.local`
- `*.db`
- `*.db-journal`
- `*.log`

项目根目录 `.gitignore` 已经覆盖这些规则。
