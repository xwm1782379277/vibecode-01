# 登录系统实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建前后端分离的玻璃拟态风格登录系统（登录/注册/Dashboard/登出）

**Architecture:** 前端 Vite + React 18 + TypeScript + TailwindCSS + shadcn/ui，后端 Express + TypeScript + Prisma + SQLite，JWT 双 token 认证（access 15min + refresh 7d），bcrypt 密码加密

**Tech Stack:** Vite, React 18, TypeScript, TailwindCSS 3, shadcn/ui, React Router 6, axios, react-hook-form, zod, Express, Prisma, SQLite, JWT, bcryptjs

---

## File Structure

### Backend
```
backend/
├── prisma/schema.prisma          # User 模型
├── src/
│   ├── index.ts                  # 入口，启动监听
│   ├── app.ts                    # Express 实例配置
│   ├── config.ts                 # 环境变量
│   ├── lib/
│   │   ├── prisma.ts             # Prisma 客户端单例
│   │   └── jwt.ts                # JWT 签发/验证
│   ├── types/
│   │   └── auth.ts               # 认证相关类型
│   ├── services/
│   │   └── auth.ts               # 注册/登录/刷新/me 业务逻辑
│   ├── middleware/
│   │   ├── auth.ts               # JWT 验证中间件
│   │   └── errorHandler.ts       # 统一错误处理
│   └── routes/
│       └── auth.ts               # 认证路由（5 个端点）
├── .env                          # 环境变量
├── package.json
└── tsconfig.json
```

### Frontend
```
frontend/src/
├── api/
│   ├── client.ts                 # axios 实例 + 拦截器
│   └── auth.ts                   # API 调用封装
├── components/
│   ├── ui/                       # shadcn/ui 生成 + 定制
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── label.tsx
│   │   └── form.tsx
│   ├── AnimatedBackground.tsx    # 光斑漂移动画背景（自研）
│   ├── GlassCard.tsx             # 毛玻璃卡片（自研）
│   └── ProtectedRoute.tsx        # 路由守卫
├── lib/
│   └── utils.ts                  # shadcn cn()
├── context/
│   └── AuthContext.tsx           # 认证状态管理
├── hooks/
│   └── useAuth.ts                # 便捷 hook
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   └── DashboardPage.tsx
├── types/
│   └── auth.ts                   # 前端类型定义
├── App.tsx                       # 路由配置
├── main.tsx                      # 入口
└── index.css                     # Tailwind + 字体 + 自定义动画
```

---

## Phase 1: Backend Foundation

### Task 1: 初始化后端项目

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/.env`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "vibecode-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "db:migrate": "prisma migrate dev --name init",
    "db:generate": "prisma generate"
  },
  "dependencies": {
    "@prisma/client": "^6.0.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "express": "^4.21.0",
    "jsonwebtoken": "^9.0.2",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/jsonwebtoken": "^9.0.7",
    "prisma": "^6.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.7.0"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: 创建 .env**

```env
PORT=3001
JWT_SECRET=vibecode-dev-jwt-secret-change-in-production
CORS_ORIGIN=http://localhost:5173
DATABASE_URL="file:./dev.db"
```

- [ ] **Step 4: 安装依赖**

```bash
cd backend && npm install
```

- [ ] **Step 5: Commit**

```bash
git add backend/package.json backend/tsconfig.json backend/.env
git commit -m "feat: init backend project with deps"
```

---

### Task 2: Prisma 数据模型 & 迁移

**Files:**
- Create: `backend/prisma/schema.prisma`

- [ ] **Step 1: 创建 schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  username  String   @unique
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
}
```

- [ ] **Step 2: 运行迁移 & 生成客户端**

```bash
cd backend && npx prisma migrate dev --name init
```

验证：`prisma/dev.db` 文件已生成，`node_modules/.prisma/client` 已生成

- [ ] **Step 3: Commit**

```bash
git add backend/prisma/
git commit -m "feat: add Prisma User model and migration"
```

---

### Task 3: 核心库 — 配置、Prisma 单例、JWT 工具、类型

**Files:**
- Create: `backend/src/config.ts`
- Create: `backend/src/lib/prisma.ts`
- Create: `backend/src/lib/jwt.ts`
- Create: `backend/src/types/auth.ts`

- [ ] **Step 1: 创建 config.ts**

```typescript
export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtAccessExpiry: '15m',
  jwtRefreshExpiry: '7d',
  bcryptRounds: 12,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
```

- [ ] **Step 2: 创建 lib/prisma.ts**

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;
```

- [ ] **Step 3: 创建 lib/jwt.ts**

```typescript
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface TokenPayload {
  userId: number;
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtAccessExpiry,
  });
}

export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtRefreshExpiry,
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwtSecret) as TokenPayload;
}
```

- [ ] **Step 4: 创建 types/auth.ts**

```typescript
export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
}
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add backend core lib - config, prisma, jwt, types"
```

---

### Task 4: 认证业务服务

**Files:**
- Create: `backend/src/services/auth.ts`

- [ ] **Step 1: 创建 services/auth.ts**

```typescript
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { signAccessToken, signRefreshToken, verifyToken } from '../lib/jwt';
import { config } from '../config';
import type { RegisterInput, LoginInput, AuthResponse, UserResponse } from '../types/auth';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: input.email }, { username: input.username }],
    },
  });

  if (existing) {
    throw new AppError(409, '用户名或邮箱已存在');
  }

  const passwordHash = await bcrypt.hash(input.password, config.bcryptRounds);

  const user = await prisma.user.create({
    data: {
      username: input.username,
      email: input.email,
      password: passwordHash,
    },
  });

  const payload = { userId: user.id };

  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
    user: { id: user.id, username: user.username, email: user.email },
  };
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new AppError(401, '邮箱或密码错误');
  }

  const valid = await bcrypt.compare(input.password, user.password);
  if (!valid) {
    throw new AppError(401, '邮箱或密码错误');
  }

  const payload = { userId: user.id };

  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
    user: { id: user.id, username: user.username, email: user.email },
  };
}

export async function refresh(
  token: string
): Promise<{ accessToken: string }> {
  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });
    if (!user) throw new Error('user not found');

    return { accessToken: signAccessToken({ userId: user.id }) };
  } catch {
    throw new AppError(401, 'refresh token 无效或已过期');
  }
}

export async function getMe(userId: number): Promise<UserResponse> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(404, '用户不存在');

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/services/
git commit -m "feat: add auth service - register, login, refresh, getMe"
```

---

### Task 5: 中间件 — JWT 验证 & 错误处理

**Files:**
- Create: `backend/src/middleware/auth.ts`
- Create: `backend/src/middleware/errorHandler.ts`

- [ ] **Step 1: 创建 middleware/auth.ts**

```typescript
import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/jwt';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: '未提供认证 token' });
    return;
  }

  try {
    const payload = verifyToken(header.slice(7));
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ message: 'token 无效或已过期' });
  }
}
```

- [ ] **Step 2: 创建 middleware/errorHandler.ts**

```typescript
import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../services/auth';
import { ZodError } from 'zod';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      message: '输入校验失败',
      errors: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
    });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ message: '服务器内部错误' });
}
```

- [ ] **Step 3: Commit**

```bash
git add backend/src/middleware/
git commit -m "feat: add auth and error handler middleware"
```

---

### Task 6: 路由 + Express App + 入口

**Files:**
- Create: `backend/src/routes/auth.ts`
- Create: `backend/src/app.ts`
- Create: `backend/src/index.ts`

- [ ] **Step 1: 创建 routes/auth.ts**

```typescript
import { Router } from 'express';
import { z } from 'zod';
import * as authService from '../services/auth';
import { authMiddleware } from '../middleware/auth';

const router = Router();

const registerSchema = z.object({
  username: z.string().min(2, '用户名至少 2 个字符'),
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '密码至少 6 个字符'),
});

const loginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(1, '请输入密码'),
});

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.login(input);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ message: '缺少 refreshToken' });
      return;
    }
    const result = await authService.refresh(refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const user = await authService.getMe(req.userId!);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', authMiddleware, (_req, res) => {
  res.json({ message: '已登出' });
});

export default router;
```

- [ ] **Step 2: 创建 app.ts**

```typescript
import express from 'express';
import cors from 'cors';
import { config } from './config';
import authRoutes from './routes/auth';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(errorHandler);

export default app;
```

- [ ] **Step 3: 创建 index.ts**

```typescript
import app from './app';
import { config } from './config';

app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
```

- [ ] **Step 4: 验证后端启动**

```bash
cd backend && npm run dev
```

验证：终端输出 `Server running on http://localhost:3001`

- [ ] **Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add auth routes, Express app, and entry point"
```

---

## Phase 2: Frontend Foundation

### Task 7: 脚手架 Vite 项目 & 安装依赖

- [ ] **Step 1: 创建 Vite 项目**

```bash
rm -rf frontend
npm create vite@latest frontend -- --template react-ts
```

- [ ] **Step 2: 安装依赖**

```bash
cd frontend && npm install
npm install react-router-dom axios react-hook-form @hookform/resolvers zod
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

- [ ] **Step 3: 安装 shadcn/ui 依赖**

```bash
cd frontend
npm install class-variance-authority clsx tailwind-merge lucide-react @radix-ui/react-slot @radix-ui/react-label
```

- [ ] **Step 4: 配置 tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(250 20% 4%)',
        foreground: 'hsl(0 0% 95%)',
        card: 'hsl(250 20% 6%)',
        'card-foreground': 'hsl(0 0% 95%)',
        primary: {
          DEFAULT: 'hsl(260 75% 70%)',
          foreground: 'hsl(0 0% 100%)',
        },
        secondary: {
          DEFAULT: 'hsl(170 80% 50%)',
          foreground: 'hsl(0 0% 0%)',
        },
        muted: {
          DEFAULT: 'hsl(250 10% 15%)',
          foreground: 'hsl(0 0% 60%)',
        },
        accent: {
          DEFAULT: 'hsl(250 10% 15%)',
          foreground: 'hsl(0 0% 95%)',
        },
        border: 'hsl(250 10% 15%)',
        input: 'hsl(250 10% 15%)',
        ring: 'hsl(260 75% 70%)',
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
      },
      fontFamily: {
        display: ['Quicksand', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 5: 配置 vite.config.ts（API 代理）**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

- [ ] **Step 6: 覆盖 tsconfig.json（添加路径别名）**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src", "vite-env.d.ts"]
}
```

- [ ] **Step 7: Commit**

```bash
git add frontend/
git commit -m "feat: scaffold Vite + React + TS project with Tailwind and shadcn deps"
```

---

### Task 8: 全局样式 & shadcn/ui 初始化

**Files:**
- Create: `frontend/src/index.css`
- Create: `frontend/src/lib/utils.ts`
- Create: `frontend/components.json`

- [ ] **Step 1: 创建 index.css（玻璃拟态主题）**

```css
@import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground antialiased;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }
}

/* 卡片入场动画 */
@keyframes cardEnter {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 按钮光泽划过 */
@keyframes shimmer {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(200%);
  }
}

/* 淡入 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.animate-card-enter {
  animation: cardEnter 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.animate-fade-in {
  animation: fadeIn 0.4s ease-out both;
}

/* 输入框聚焦光晕 */
.glass-input:focus {
  box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.15);
}

/* 自定义滚动条 */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}
```

- [ ] **Step 2: 创建 lib/utils.ts**

```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 3: 创建 components.json（shadcn/ui 配置）**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "zinc",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

- [ ] **Step 4: 添加 shadcn/ui 组件**

```bash
cd frontend
npx shadcn@latest add button input card label form --yes
```

验证：`src/components/ui/` 下生成了 `button.tsx`, `input.tsx`, `card.tsx`, `label.tsx`, `form.tsx`

- [ ] **Step 5: 验证 shadcn 组件样式兼容**

shadcn 组件通过 CSS 变量（`--primary`, `--border`, `--input` 等）自动适配主题色。验证 `button.tsx` 和 `input.tsx` 的默认样式使用了 CSS 变量，无需修改组件源码。页面中通过 className 传入自定义样式（如渐变背景、圆角）来覆盖。

- [ ] **Step 6: 可选：在 input.tsx 中添加 glass-input class**

在 `input.tsx` 的 className 默认值末尾添加 `glass-input`（已在 index.css 中定义聚焦光晕），使所有 Input 自动获得玻璃聚焦效果。如果 shadcn 生成的组件结构不同，跳过此步，改在页面使用时手动添加。

- [ ] **Step 7: Commit**

```bash
git add frontend/
git commit -m "feat: add glass morphism theme, shadcn/ui init and customization"
```

---

### Task 9: 前端 — 类型定义 & API 层

**Files:**
- Create: `frontend/src/types/auth.ts`
- Create: `frontend/src/api/client.ts`
- Create: `frontend/src/api/auth.ts`

- [ ] **Step 1: 创建 types/auth.ts**

```typescript
export interface User {
  id: number;
  username: string;
  email: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}
```

- [ ] **Step 2: 创建 api/client.ts**

```typescript
import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// 请求拦截器：附加 access token
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：401 自动刷新
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token!);
    }
  });
  failedQueue = [];
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return client(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        isRefreshing = false;
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post('/api/auth/refresh', { refreshToken });
        localStorage.setItem('accessToken', data.accessToken);
        processQueue(null, data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return client(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default client;
```

- [ ] **Step 3: 创建 api/auth.ts**

```typescript
import client from './client';
import type { AuthResponse, LoginInput, RegisterInput, User } from '../types/auth';

export async function login(input: LoginInput): Promise<AuthResponse> {
  const { data } = await client.post<AuthResponse>('/auth/login', input);
  return data;
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const { data } = await client.post<AuthResponse>('/auth/register', input);
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await client.get<User>('/auth/me');
  return data;
}

export async function logout(): Promise<void> {
  await client.post('/auth/logout');
}
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/types/ frontend/src/api/
git commit -m "feat: add frontend auth types, API client with interceptors"
```

---

### Task 10: 认证状态管理 — AuthContext + useAuth

**Files:**
- Create: `frontend/src/context/AuthContext.tsx`
- Create: `frontend/src/hooks/useAuth.ts`

- [ ] **Step 1: 创建 context/AuthContext.tsx**

```typescript
import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User, LoginInput, RegisterInput } from '../types/auth';
import * as authApi from '../api/auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 启动时恢复登录态
  useEffect(() => {
    const token = localStorage.getItem(ACCESS_KEY);
    if (!token) {
      setIsLoading(false);
      return;
    }

    authApi
      .getMe()
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem(ACCESS_KEY);
        localStorage.removeItem(REFRESH_KEY);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const res = await authApi.login(input);
    localStorage.setItem(ACCESS_KEY, res.accessToken);
    localStorage.setItem(REFRESH_KEY, res.refreshToken);
    setUser(res.user);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await authApi.register(input);
    localStorage.setItem(ACCESS_KEY, res.accessToken);
    localStorage.setItem(REFRESH_KEY, res.refreshToken);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    authApi.logout().catch(() => {});
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
```

- [ ] **Step 2: 创建 hooks/useAuth.ts**

```typescript
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/context/ frontend/src/hooks/
git commit -m "feat: add AuthContext and useAuth hook"
```

---

## Phase 3: Frontend UI

### Task 11: 自研视觉组件 — AnimatedBackground & GlassCard

**Files:**
- Create: `frontend/src/components/AnimatedBackground.tsx`
- Create: `frontend/src/components/GlassCard.tsx`

- [ ] **Step 1: 创建 AnimatedBackground.tsx**

```typescript
const orbs = [
  { color: 'rgba(139, 92, 246, 0.3)', size: 400, left: '5%', top: '15%', tx: 120, ty: 80, dur: 20 },
  { color: 'rgba(6, 182, 212, 0.2)', size: 300, left: '65%', top: '55%', tx: -90, ty: -70, dur: 25 },
  { color: 'rgba(168, 85, 247, 0.25)', size: 350, left: '45%', top: '5%', tx: 70, ty: 110, dur: 18 },
  { color: 'rgba(45, 212, 191, 0.2)', size: 280, left: '25%', top: '75%', tx: -110, ty: -50, dur: 22 },
];

const keyframes = orbs
  .map(
    (orb, i) => `
@keyframes orb-${i} {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(${orb.tx}px, ${orb.ty}px) scale(1.1); }
  50% { transform: translate(${-orb.tx * 0.5}px, ${-orb.ty * 0.8}px) scale(0.95); }
  75% { transform: translate(${orb.tx * 0.7}px, ${-orb.ty * 0.3}px) scale(1.05); }
}`
  )
  .join('\n');

const styleId = 'animated-bg-orb-keyframes';

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: -1 }}>
      <style>{keyframes}</style>
      {orbs.map((orb, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
            filter: 'blur(100px)',
            left: orb.left,
            top: orb.top,
            animation: `orb-${i} ${orb.dur}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}
```

> 注意：`<style>{keyframes}</style>` 改为在文件顶部用常量 `orbKeyframes` 存储 CSS 字符串，插入时用 `<style>{orbKeyframes}</style>`。

- [ ] **Step 2: 创建 GlassCard.tsx**

```typescript
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export default function GlassCard({ children, className = '', delay = 0 }: GlassCardProps) {
  return (
    <div
      className={`bg-white/[0.03] backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-8 shadow-2xl animate-card-enter ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/AnimatedBackground.tsx frontend/src/components/GlassCard.tsx
git commit -m "feat: add AnimatedBackground and GlassCard components"
```

---

### Task 12: 路由守卫 — ProtectedRoute & NotFoundPage

**Files:**
- Create: `frontend/src/components/ProtectedRoute.tsx`

- [ ] **Step 1: 创建 ProtectedRoute.tsx**

```typescript
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-violet-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/components/ProtectedRoute.tsx
git commit -m "feat: add ProtectedRoute component"
```

---

### Task 13: 登录页 — LoginPage

**Files:**
- Create: `frontend/src/pages/LoginPage.tsx`

- [ ] **Step 1: 创建 LoginPage.tsx**

```typescript
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import GlassCard from '../components/GlassCard';
import { LogIn } from 'lucide-react';

const schema = z.object({
  email: z.string().min(1, '请输入邮箱').email('邮箱格式不正确'),
  password: z.string().min(1, '请输入密码'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-violet-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: FormData) => {
    setServerError('');
    setSubmitting(true);
    try {
      await login(data);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response?.data?.message
          : undefined;
      setServerError(msg || '登录失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <GlassCard className="w-full max-w-md" delay={200}>
        <div className="text-center mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-white/10 mb-5">
            <LogIn className="w-7 h-7 text-violet-300" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-foreground">欢迎回来</h1>
          <p className="text-muted-foreground mt-2 text-sm">请输入邮箱和密码登录</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {serverError && (
            <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3 animate-fade-in">
              {serverError}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              {...register('email')}
              className={errors.email ? 'border-red-400/50' : ''}
            />
            {errors.email && (
              <p className="text-xs text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className={errors.password ? 'border-red-400/50' : ''}
            />
            {errors.password && (
              <p className="text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-gradient-to-r from-violet-500 to-cyan-400 hover:from-violet-400 hover:to-cyan-300 text-white font-medium rounded-xl relative overflow-hidden"
          >
            {submitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              '登 录'
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
          还没有账号？{' '}
          <Link to="/register" className="text-violet-400 hover:text-violet-300 transition-colors">
            立即注册
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/LoginPage.tsx
git commit -m "feat: add LoginPage with glass morphism design"
```

---

### Task 14: 注册页 — RegisterPage

**Files:**
- Create: `frontend/src/pages/RegisterPage.tsx`

- [ ] **Step 1: 创建 RegisterPage.tsx**

```typescript
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import GlassCard from '../components/GlassCard';
import { UserPlus } from 'lucide-react';

const schema = z
  .object({
    username: z.string().min(2, '用户名至少 2 个字符'),
    email: z.string().min(1, '请输入邮箱').email('邮箱格式不正确'),
    password: z.string().min(6, '密码至少 6 个字符'),
    confirmPassword: z.string().min(1, '请确认密码'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: '两次输入的密码不一致',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser, isAuthenticated, isLoading: authLoading } = useAuth();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-violet-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data: FormData) => {
    setServerError('');
    setSubmitting(true);
    try {
      await registerUser({
        username: data.username,
        email: data.email,
        password: data.password,
      });
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response: { data: { message: string } } }).response?.data?.message
          : undefined;
      setServerError(msg || '注册失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <GlassCard className="w-full max-w-md" delay={200}>
        <div className="text-center mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border border-white/10 mb-5">
            <UserPlus className="w-7 h-7 text-violet-300" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-foreground">创建账号</h1>
          <p className="text-muted-foreground mt-2 text-sm">填写以下信息完成注册</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3 animate-fade-in">
              {serverError}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="username">用户名</Label>
            <Input id="username" placeholder="你的用户名" {...register('username')} />
            {errors.username && <p className="text-xs text-red-400">{errors.username.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input id="email" type="email" placeholder="your@email.com" {...register('email')} />
            {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input id="password" type="password" placeholder="至少 6 个字符" {...register('password')} />
            {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">确认密码</Label>
            <Input id="confirmPassword" type="password" placeholder="再次输入密码" {...register('confirmPassword')} />
            {errors.confirmPassword && (
              <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-gradient-to-r from-violet-500 to-cyan-400 hover:from-violet-400 hover:to-cyan-300 text-white font-medium rounded-xl relative overflow-hidden"
          >
            {submitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              '注 册'
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-8 animate-fade-in" style={{ animationDelay: '600ms' }}>
          已有账号？{' '}
          <Link to="/login" className="text-violet-400 hover:text-violet-300 transition-colors">
            去登录
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/RegisterPage.tsx
git commit -m "feat: add RegisterPage"
```

---

### Task 15: Dashboard & NotFound 页面

**Files:**
- Create: `frontend/src/pages/DashboardPage.tsx`
- 在 App.tsx 中内联 NotFound 组件

- [ ] **Step 1: 创建 DashboardPage.tsx**

```typescript
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import GlassCard from '../components/GlassCard';
import { LogOut, User as UserIcon, Mail, Calendar } from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <GlassCard className="w-full max-w-lg" delay={200}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-violet-500/30 to-cyan-400/30 border border-white/10 mb-6">
            <span className="font-display text-3xl font-bold text-violet-300">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            你好，{user?.username}
          </h1>
          <p className="text-muted-foreground mt-2">欢迎回来</p>
        </div>

        <div className="space-y-3 mb-8">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <UserIcon className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{user?.username}</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{user?.email}</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString('zh-CN')
                : '—'}
            </span>
          </div>
        </div>

        <Button
          onClick={logout}
          variant="outline"
          className="w-full border-white/10 hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
        >
          <LogOut className="w-4 h-4 mr-2" />
          退出登录
        </Button>
      </GlassCard>
    </div>
  );
}
```

- [ ] **Step 2: 在 App.tsx 中添加 NotFound 路由（见 Task 16）**

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/DashboardPage.tsx
git commit -m "feat: add DashboardPage with user info and logout"
```

---

### Task 16: App 路由 & 入口文件

**Files:**
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/main.tsx`
- Modify: `frontend/index.html`

- [ ] **Step 1: 修改 App.tsx**

```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AnimatedBackground from './components/AnimatedBackground';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';

function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="font-display text-6xl font-bold text-foreground/20">404</h1>
      <p className="text-muted-foreground">页面不存在</p>
      <a href="/" className="text-violet-400 hover:text-violet-300 text-sm transition-colors">
        返回首页
      </a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AnimatedBackground />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

- [ ] **Step 2: 修改 main.tsx**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 3: 修改 index.html（确保字体预加载）**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <title>VibeCode</title>
  </head>
  <body class="bg-background text-foreground">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/App.tsx frontend/src/main.tsx frontend/index.html
git commit -m "feat: add App router, main entry, and update index.html"
```

---

## Phase 4: Integration & Verification

### Task 17: 端到端验证

- [ ] **Step 1: 启动后端**

```bash
cd backend && npm run dev
```

验证：终端显示 `Server running on http://localhost:3001`

- [ ] **Step 2: 启动前端**

```bash
cd frontend && npm run dev
```

验证：终端显示 Vite dev server 启动信息

- [ ] **Step 3: 手动测试完整流程**

1. 打开浏览器访问 `http://localhost:5173`
2. 验证自动重定向到 `/login`
3. 点击"立即注册"进入 `/register`，填写表单注册新用户
4. 注册成功后自动跳转 `/dashboard`，显示用户信息
5. 点击"退出登录"，跳转回 `/login`
6. 用注册的邮箱密码登录，验证可正常登录
7. 关闭页面重新打开，验证 auto-login（token 恢复）正常工作
8. 验证 404 页面：访问 `/random-path` 显示 404

- [ ] **Step 4: API 直接测试（curl）**

```bash
# 注册
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"123456"}'

# 登录
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# 获取当前用户（替换 TOKEN）
curl http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer <accessToken>"
```

- [ ] **Step 5: 验证通过后，commit 任何修正**

```bash
git status
# 如有修改
git add -A
git commit -m "fix: integration tweaks"
```

---

## Summary

- **17 个 Task**，每个 2-5 分钟
- **后端 6 个 Task**：项目初始化 → Prisma 迁移 → 核心 lib → 业务服务 → 中间件 → 路由+App
- **前端 10 个 Task**：脚手架 → 主题+shadcn → API 层 → AuthContext → 视觉组件 → 路由守卫 → 三个页面 → App 路由
- **验证 1 个 Task**：端到端手动测试
