# 登录系统设计文档

**日期**: 2026-05-15  
**状态**: 已确认

---

## 1. 概述

搭建前后端分离的登录系统，包含登录、注册、Dashboard、登出功能。

## 2. 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vite + React 18 + TypeScript + TailwindCSS 3 + shadcn/ui |
| 后端 | Express + TypeScript + Prisma ORM + SQLite |
| 认证 | JWT（access token 15min + refresh token 7d）+ bcrypt 密码加密 |
| 包管理 | npm |

> **UI 策略**: 主体视觉风格按玻璃拟态手写实现（Button、Input、GlassCard 等核心展示组件自研），shadcn/ui 提供基础交互组件（如 Form、Label 等）和无障碍支持，样式通过 CSS 变量和 Tailwind 覆盖对齐玻璃拟态方向。

## 3. 视觉设计 — 玻璃拟态 · 柔和渐变

### 3.1 风格定位

- **基调**: 深色底 + 毛玻璃卡片 + 柔和渐变光斑背景
- **文字**: 标题 Quicksand，正文 Inter / 系统回退
- **强调色**: 紫罗兰 `#a78bfa` → 青绿 `#2dd4bf` 渐变，仅用于按钮和聚焦态
- **配色**: 主文字 `#f0f0f5`，次级 `rgba(255,255,255,0.5)`
- **圆角**: 统一 `rounded-2xl`(16px)，大卡片 `rounded-3xl`(24px)

### 3.2 动效规格

- **背景**: 3-4 个模糊光斑（blur-3xl），不同颜色，沿椭圆轨迹漂移，周期 15-25s
- **卡片入场**: stagger 上浮 + 淡入，0.6s cubic-bezier
- **输入框聚焦**: 边框过渡到紫罗兰 + 外发光 box-shadow
- **按钮 hover**: `::before` 伪元素白色光泽从左到右划过 0.4s
- **按钮 click**: scale(0.97)

## 4. 后端设计

### 4.1 目录结构

```
backend/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── index.ts              # 入口
│   ├── app.ts                # Express 配置
│   ├── config.ts             # 环境变量读取
│   ├── middleware/
│   │   ├── auth.ts           # JWT 验证中间件
│   │   └── errorHandler.ts   # 统一错误处理
│   ├── routes/
│   │   └── auth.ts           # 认证路由
│   ├── services/
│   │   └── auth.ts           # 认证业务逻辑
│   ├── lib/
│   │   ├── prisma.ts         # Prisma 客户端单例
│   │   └── jwt.ts            # JWT 签发/验证
│   └── types/
│       └── auth.ts           # 类型定义
├── .env
├── package.json
└── tsconfig.json
```

### 4.2 API 端点

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| POST | `/api/auth/register` | 注册 | 无 |
| POST | `/api/auth/login` | 登录 | 无 |
| POST | `/api/auth/refresh` | 刷新 token | refresh token |
| GET | `/api/auth/me` | 当前用户 | access token |
| POST | `/api/auth/logout` | 登出 | access token |

### 4.3 数据模型

```
User {
  id        Int      @id @default(autoincrement())
  username  String   @unique
  email     String   @unique
  password  String   // bcrypt hash
  createdAt DateTime @default(now())
}
```

### 4.4 请求/响应格式

**POST /api/auth/register**
```
Request:  { username: string, email: string, password: string }
Response: { accessToken: string, refreshToken: string, user: { id, username, email } }
```

**POST /api/auth/login**
```
Request:  { email: string, password: string }
Response: { accessToken: string, refreshToken: string, user: { id, username, email } }
```

**GET /api/auth/me**
```
Response: { id: number, username: string, email: string, createdAt: string }
```

### 4.5 安全措施

- 密码 bcrypt salt rounds = 12
- JWT HS256，secret 存 `.env`
- CORS 白名单只允许 `http://localhost:5173`
- 输入校验：email 格式、password 最小 6 字符、username 最小 2 字符
- 密码不返回给客户端

## 5. 前端设计

### 5.1 目录结构

```
frontend/src/
├── api/
│   ├── client.ts            # axios 实例 + 拦截器
│   └── auth.ts              # auth API 封装
├── components/
│   ├── ui/                  # shadcn/ui 组件（可被覆盖样式）
│   │   ├── button.tsx       # shadcn 按钮（玻璃渐变风格覆盖）
│   │   ├── input.tsx        # shadcn 输入框（玻璃聚焦光晕覆盖）
│   │   ├── card.tsx         # shadcn 卡片
│   │   ├── label.tsx        # shadcn 标签
│   │   └── form.tsx         # shadcn 表单（react-hook-form + zod）
│   ├── GlassCard.tsx        # 毛玻璃卡片（自研，核心展示组件）
│   ├── ProtectedRoute.tsx   # 路由守卫
│   └── AnimatedBackground.tsx  # 渐变光斑背景（自研）
├── lib/
│   └── utils.ts             # shadcn cn() 工具函数
├── context/
│   └── AuthContext.tsx      # 认证状态管理
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   └── DashboardPage.tsx
├── hooks/
│   └── useAuth.ts           # useContext(AuthContext) 封装
├── types/
│   └── auth.ts              # 类型定义
├── App.tsx                  # 路由配置
├── main.tsx                 # 入口
└── index.css                # Tailwind + CSS 变量 + 字体引入
```

### 5.2 路由

| 路径 | 组件 | 访问控制 |
|------|------|---------|
| `/login` | LoginPage | 公开，已登录重定向 `/dashboard` |
| `/register` | RegisterPage | 公开，已登录重定向 `/dashboard` |
| `/dashboard` | DashboardPage | ProtectedRoute，未登录重定向 `/login` |
| `*` | NotFoundPage | 公开 |

### 5.3 认证状态管理

AuthContext 提供:
- `user: User | null`
- `token: string | null`
- `isLoading: boolean`
- `login(email, password): Promise<void>`
- `register(username, email, password): Promise<void>`
- `logout(): void`

启动流程:
1. 从 localStorage 恢复 token
2. 有 token → GET /api/auth/me 验证 → 成功写入 user / 失败清除
3. isLoading 期间渲染 loading 状态，不渲染路由

### 5.4 axios 拦截器

- 请求拦截器: 自动附加 `Authorization: Bearer <accessToken>`
- 响应拦截器: 401 → 调用 refresh 接口 → 成功则更新 token 并重试 / 失败则清除登录态跳转登录页

## 6. 开发环境

- 前端: `localhost:5173`（Vite dev server，proxy `/api` → `localhost:3001`）
- 后端: `localhost:3001`（Express + tsx watch）
- 数据库: SQLite 文件 `backend/prisma/dev.db`

## 7. 测试策略

- 后端: 登录/注册/refresh/me 的核心逻辑单测（vitest）
- 前端: 暂不做测试，用浏览器手动验证

## 8. 不在范围内

- 忘记密码
- 邮箱验证
- OAuth 第三方登录
- 用户角色/权限
- Docker 部署
