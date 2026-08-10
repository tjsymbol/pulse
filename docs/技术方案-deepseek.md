好的，我来为你生成一份完整、专业的技术方案文档。这份文档可以作为你开发过程中的指导手册，也可以作为项目开源时的设计文档。

---

# Pulse - 系统监控与管理工具
## 技术方案文档

---

## 📋 文档信息

| 项目 | 内容 |
|------|------|
| **项目名称** | Pulse |
| **项目定位** | 轻量级系统监控与管理工具 |
| **文档版本** | v1.0 |
| **编写日期** | 2026年8月 |
| **技术栈** | Vue 3 + Node.js + Express + SQLite |

---

## 1. 项目概述

### 1.1 项目背景

系统管理员和开发者需要实时了解服务器或本地机器的运行状态，包括 CPU、内存、磁盘、网络等关键指标。同时，管理 Docker 容器和进程（特别是 PM2 管理的 Node.js 进程）也是日常高频操作。现有工具如 Beszel、Netdata 等功能强大但配置复杂、使用体验不佳，且对 PM2 和 Docker 的深度管理支持不足。

### 1.2 项目目标

开发一款**轻量级、易部署、开箱即用**的系统监控与管理工具，核心目标：

- **监控**：实时展示 CPU、内存、磁盘、网络使用情况
- **管理**：支持 Docker 容器的启停和 PM2 进程的启停
- **体验**：简洁直观的 Web 界面，5 分钟内完成部署
- **轻量**：资源占用低，适合个人开发者和小型团队

### 1.3 适用场景

| 场景 | 说明 |
|------|------|
| 个人开发机 | 监控本地资源，管理本地 Docker/PM2 服务 |
| 服务器运维 | 远程监控服务器状态 |
| 团队协作 | 小型团队共享监控面板 |
| 学习实验 | 学习系统监控和容器管理的原理 |

---

## 2. 技术选型

### 2.1 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                      用户浏览器                             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Vue 3 前端 (SPA)                        │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│  │ 监控仪表盘│ │ Docker  │ │ 进程管理 │ │ 系统设置 │        │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘        │
│            ECharts + Element Plus + Pinia                  │
└─────────────────────────────────────────────────────────────┘
                              │
                          HTTP/WS
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  Express RESTful API                       │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  /api/metrics  │  /api/docker  │  /api/process    │  │
│  └─────────────────────────────────────────────────────┘  │
│            systeminformation + child_process              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    SQLite 数据库                           │
│           (历史数据持久化 + 配置存储)                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    系统底层                                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│  │   CPU    │ │  内存    │ │  磁盘    │ │  网络    │    │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘    │
│  ┌──────────┐ ┌──────────┐                               │
│  │  Docker  │ │   PM2    │                               │
│  └──────────┘ └──────────┘                               │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 技术选型理由

#### 2.2.1 前端：Vue 3

| 考量因素 | 选择理由 |
|----------|----------|
| **生态成熟** | 丰富的组件库和工具链，开发效率高 |
| **组合式 API** | 逻辑复用性强，代码组织清晰 |
| **响应式系统** | 适合实时数据展示场景 |
| **学习曲线** | 相对平缓，社区资源丰富 |
| **构建工具** | Vite 提供极速的开发体验 |

#### 2.2.2 后端：Node.js + Express

| 考量因素 | 选择理由 |
|----------|----------|
| **语言统一** | 前后端均为 JavaScript/TypeScript |
| **非阻塞 I/O** | 适合 I/O 密集型的监控数据采集 |
| **生态丰富** | npm 拥有海量库，systeminformation 等完美支持 |
| **轻量部署** | 无需编译，即改即用 |
| **跨平台** | 完美支持 Windows/macOS/Linux |

#### 2.2.3 数据库：SQLite

| 考量因素 | 选择理由 |
|----------|----------|
| **零配置** | 无需单独安装数据库服务 |
| **单文件** | 数据存储为一个文件，便于备份和迁移 |
| **轻量** | 资源占用极低，适合系统工具定位 |
| **标准 SQL** | 开发维护简单 |
| **嵌入式** | 随应用启动，无需管理 |

### 2.3 完整技术清单

| 层级 | 技术 | 版本 | 用途 |
|------|------|------|------|
| **前端框架** | Vue 3 | ^3.4.x | UI 核心框架 |
| **前端构建** | Vite | ^5.x | 构建与开发服务器 |
| **状态管理** | Pinia | ^2.x | 全局状态管理 |
| **路由管理** | Vue Router | ^4.x | 页面路由 |
| **UI 组件库** | Element Plus | ^2.x | 基础 UI 组件 |
| **图表库** | ECharts | ^5.x | 监控数据可视化 |
| **HTTP 客户端** | Axios | ^1.x | API 调用 |
| **类型检查** | TypeScript | ^5.x | 类型安全 |
| **后端框架** | Express | ^4.x | RESTful API |
| **后端运行时** | Node.js | >=18.x | 运行环境 |
| **数据库驱动** | better-sqlite3 | ^9.x | SQLite 同步操作 |
| **系统信息** | systeminformation | ^5.x | 跨平台系统监控 |
| **进程资源** | pidusage | ^3.x | 单进程资源监控 |
| **定时任务** | node-schedule | ^2.x | 定时采集指标 |
| **日志管理** | winston / pino | ^3.x | 日志记录 |
| **配置管理** | dotenv | ^16.x | 环境变量 |
| **代码规范** | ESLint + Prettier | 最新 | 代码质量 |
| **版本控制** | Git | - | 代码管理 |
| **测试框架** | Vitest / Jest | ^1.x | 单元测试 |

---

## 3. 功能模块设计

### 3.1 模块总览

```
Pulse
├── 系统监控模块
│   ├── CPU 监控（使用率、频率、核心数）
│   ├── 内存监控（总量、已用、可用、交换区）
│   ├── 磁盘监控（分区、使用量、读写速度）
│   └── 网络监控（流量、连接数、IP 信息）
├── 数据可视化模块
│   ├── 实时仪表盘
│   ├── 历史趋势图（ECharts）
│   └── 数据导出
├── Docker 管理模块
│   ├── 容器列表
│   ├── 容器详情（状态、资源占用）
│   ├── 容器启动/停止/重启
│   └── 容器日志查看
├── 进程管理模块
│   ├── PM2 进程列表
│   ├── PM2 进程启停
│   ├── PM2 日志查看
│   └── 系统进程列表（可选）
├── 数据存储模块
│   ├── 监控数据持久化
│   ├── 配置管理
│   └── 数据清理策略
└── 系统管理模块
    ├── 用户认证（基础）
    ├── 系统设置
    └── 日志管理
```

### 3.2 详细功能设计

#### 3.2.1 系统监控模块

| 功能 | 接口 | 数据来源 | 更新频率 |
|------|------|----------|----------|
| CPU 使用率 | `/api/metrics/cpu` | `si.currentLoad()` | 实时/1s |
| CPU 详细信息 | `/api/metrics/cpu/info` | `si.cpu()` | 启动时 |
| 内存使用情况 | `/api/metrics/memory` | `si.mem()` | 实时/1s |
| 磁盘使用情况 | `/api/metrics/disk` | `si.fsSize()` | 实时/5s |
| 磁盘读写速度 | `/api/metrics/disk/io` | `si.disksIO()` | 实时/2s |
| 网络流量 | `/api/metrics/network` | `si.networkStats()` | 实时/2s |
| 系统概览 | `/api/metrics/overview` | 综合 | 实时/3s |

**数据结构示例**：

```typescript
interface SystemMetrics {
  timestamp: number;
  cpu: {
    usage: number;          // 总使用率 (%)
    cores: number;          // 核心数
    speed: string;          // 频率
    perCore: number[];      // 每核心使用率
  };
  memory: {
    total: number;          // 总内存 (bytes)
    used: number;           // 已用 (bytes)
    free: number;           // 可用 (bytes)
    swapTotal: number;
    swapUsed: number;
    usagePercent: number;
  };
  disk: Array<{
    mount: string;          // 挂载点
    total: number;
    used: number;
    free: number;
    usagePercent: number;
  }>;
  network: {
    rx: number;             // 接收速率 (bytes/s)
    tx: number;             // 发送速率 (bytes/s)
    totalRx: number;        // 累计接收
    totalTx: number;        // 累计发送
  };
}
```

#### 3.2.2 数据可视化模块

| 图表类型 | 展示内容 | 时间范围 |
|----------|----------|----------|
| **仪表盘** | CPU/内存/磁盘使用率 | 实时 |
| **折线图** | CPU/内存历史趋势 | 1h / 6h / 12h / 24h / 7d |
| **折线图** | 网络流量趋势 | 1h / 6h / 12h / 24h |
| **饼图** | 磁盘分区使用情况 | 实时 |
| **条形图** | 各核心 CPU 负载 | 实时 |
| **表格** | 进程资源占用排行 | 实时 |

#### 3.2.3 Docker 管理模块

| 功能 | 接口 | 底层命令 |
|------|------|----------|
| 获取容器列表 | `/api/docker/containers` | `docker ps -a --format "{{json .}}"` |
| 获取容器详情 | `/api/docker/containers/:id` | `docker inspect :id` |
| 启动容器 | `POST /api/docker/containers/:id/start` | `docker start :id` |
| 停止容器 | `POST /api/docker/containers/:id/stop` | `docker stop :id` |
| 重启容器 | `POST /api/docker/containers/:id/restart` | `docker restart :id` |
| 删除容器 | `DELETE /api/docker/containers/:id` | `docker rm :id` |
| 查看容器日志 | `GET /api/docker/containers/:id/logs` | `docker logs :id --tail 100` |
| 获取容器资源 | `GET /api/docker/containers/:id/stats` | `docker stats :id --no-stream` |

**接口请求/响应示例**：

```typescript
// GET /api/docker/containers
// Response
{
  code: 0,
  data: [
    {
      id: "abc123",
      name: "nginx-web",
      image: "nginx:latest",
      status: "running",     // running | stopped | exited | paused
      state: "Up 2 hours",
      ports: "0.0.0.0:80->80/tcp",
      created: "2026-08-01T10:00:00Z",
      cpuUsage: 0.5,
      memoryUsage: 128,      // MB
      networkRx: 1024,
      networkTx: 512
    }
  ]
}
```

#### 3.2.4 进程管理模块（PM2）

| 功能 | 接口 | 底层命令 |
|------|------|----------|
| 获取进程列表 | `/api/processes/pm2` | `pm2 jlist` |
| 启动进程 | `POST /api/processes/pm2/start` | `pm2 start <name>` |
| 停止进程 | `POST /api/processes/pm2/:id/stop` | `pm2 stop :id` |
| 重启进程 | `POST /api/processes/pm2/:id/restart` | `pm2 restart :id` |
| 删除进程 | `DELETE /api/processes/pm2/:id` | `pm2 delete :id` |
| 查看日志 | `GET /api/processes/pm2/:id/logs` | `pm2 logs :id --lines 100` |
| 获取进程详情 | `GET /api/processes/pm2/:id` | `pm2 describe :id` |

**接口请求/响应示例**：

```typescript
// GET /api/processes/pm2
// Response
{
  code: 0,
  data: [
    {
      name: "api-server",
      id: 0,
      pid: 12345,
      status: "online",       // online | stopped | errored | launching
      cpu: 2.5,               // %
      memory: 128,            // MB
      uptime: 3600,           // seconds
      restarts: 3,
      execMode: "fork",
      script: "/app/server.js"
    }
  ]
}

// POST /api/processes/pm2/start
// Request Body
{
  script: "/app/server.js",   // 脚本路径（必填）
  name: "api-server",          // 进程名（可选）
  args: "--port 3000",         // 启动参数（可选）
  env: { NODE_ENV: "production" } // 环境变量（可选）
}
```

#### 3.2.5 数据存储模块

**数据库表设计**：

```sql
-- 监控历史数据表
CREATE TABLE metrics_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp INTEGER NOT NULL,       -- Unix 时间戳 (毫秒)
  cpu_usage REAL,                   -- CPU 使用率 (%)
  cpu_per_core TEXT,                -- 每核心使用率 (JSON)
  memory_total INTEGER,             -- 总内存 (bytes)
  memory_used INTEGER,              -- 已用内存 (bytes)
  memory_free INTEGER,              -- 可用内存 (bytes)
  memory_swap_total INTEGER,
  memory_swap_used INTEGER,
  disk_data TEXT,                   -- 磁盘数据 (JSON)
  network_rx INTEGER,               -- 接收速率 (bytes/s)
  network_tx INTEGER,               -- 发送速率 (bytes/s)
  network_total_rx INTEGER,         -- 累计接收 (bytes)
  network_total_tx INTEGER          -- 累计发送 (bytes)
);

-- 用户配置表
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at INTEGER
);

-- 告警规则表（预留）
CREATE TABLE alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  metric TEXT,                      -- cpu | memory | disk
  condition TEXT,                   -- > | < | >= | <= | ==
  threshold REAL,
  enabled INTEGER DEFAULT 1,
  created_at INTEGER,
  updated_at INTEGER
);

-- 操作日志表
CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT,                      -- docker_start | pm2_stop | etc
  target TEXT,                      -- 目标名称
  detail TEXT,                      -- 详细信息 (JSON)
  ip TEXT,
  user_agent TEXT,
  created_at INTEGER
);
```

**数据清理策略**：

| 数据类型 | 保留期限 | 清理方式 |
|----------|----------|----------|
| 监控数据（秒级） | 1 小时 | 自动清理 |
| 监控数据（分钟级聚合） | 7 天 | 自动清理 |
| 监控数据（小时级聚合） | 30 天 | 自动清理 |
| 操作日志 | 90 天 | 自动清理 |

---

## 4. 接口设计

### 4.1 统一响应格式

```typescript
interface ApiResponse<T = any> {
  code: number;        // 0=成功, 非0=错误
  message: string;     // 提示信息
  data?: T;            // 响应数据
  timestamp: number;   // 时间戳
}

// 成功示例
{ code: 0, message: "success", data: {...}, timestamp: 1723456789000 }

// 失败示例
{ code: 10001, message: "Docker未安装或未启动", timestamp: 1723456789000 }
```

### 4.2 错误码定义

| 错误码 | 含义 |
|--------|------|
| 0 | 成功 |
| 10000 | 未知错误 |
| 10001 | Docker 未安装或未启动 |
| 10002 | PM2 未安装或未启动 |
| 10003 | 系统信息获取失败 |
| 10004 | 参数错误 |
| 10005 | 资源不存在 |
| 10006 | 权限不足 |
| 10007 | 操作超时 |
| 10008 | 数据库错误 |

### 4.3 API 列表

#### 4.3.1 系统监控接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/metrics/overview` | 获取系统概览 |
| GET | `/api/metrics/cpu` | 获取 CPU 信息 |
| GET | `/api/metrics/cpu/info` | 获取 CPU 详细信息 |
| GET | `/api/metrics/memory` | 获取内存信息 |
| GET | `/api/metrics/disk` | 获取磁盘信息 |
| GET | `/api/metrics/disk/io` | 获取磁盘 I/O |
| GET | `/api/metrics/network` | 获取网络信息 |
| GET | `/api/metrics/history?range=1h` | 获取历史数据 |

#### 4.3.2 Docker 管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/docker/containers` | 获取容器列表 |
| GET | `/api/docker/containers/:id` | 获取容器详情 |
| POST | `/api/docker/containers/:id/start` | 启动容器 |
| POST | `/api/docker/containers/:id/stop` | 停止容器 |
| POST | `/api/docker/containers/:id/restart` | 重启容器 |
| DELETE | `/api/docker/containers/:id` | 删除容器 |
| GET | `/api/docker/containers/:id/logs` | 获取容器日志 |
| GET | `/api/docker/containers/:id/stats` | 获取容器资源统计 |

#### 4.3.3 进程管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/processes/pm2` | 获取 PM2 进程列表 |
| GET | `/api/processes/pm2/:id` | 获取进程详情 |
| POST | `/api/processes/pm2/start` | 启动 PM2 进程 |
| POST | `/api/processes/pm2/:id/stop` | 停止 PM2 进程 |
| POST | `/api/processes/pm2/:id/restart` | 重启 PM2 进程 |
| DELETE | `/api/processes/pm2/:id` | 删除 PM2 进程 |
| GET | `/api/processes/pm2/:id/logs` | 获取进程日志 |
| GET | `/api/processes/system` | 获取系统进程列表（可选）|

#### 4.3.4 系统管理接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/settings` | 获取系统设置 |
| PUT | `/api/settings` | 更新系统设置 |
| GET | `/api/health` | 健康检查 |
| GET | `/api/audit/logs` | 获取操作日志 |

---

## 5. 部署方案

### 5.1 部署方式

#### 方式一：源码部署

```bash
# 1. 克隆项目
git clone https://github.com/tjsymbol/pulse.git
cd pulse

# 2. 安装后端依赖
cd backend
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 4. 启动后端
npm start

# 5. 安装前端依赖并构建
cd ../frontend
npm install
npm run build

# 6. 将构建产物复制到后端 public 目录
cp -r dist/* ../backend/public/
```

#### 方式二：Docker 部署

**Dockerfile**：

```dockerfile
# 多阶段构建
FROM node:18-alpine AS builder

WORKDIR /app

# 构建前端
COPY frontend/ ./frontend/
RUN cd frontend && npm install && npm run build

# 构建后端
COPY backend/ ./backend/
RUN cd backend && npm install --production

# 生产镜像
FROM node:18-alpine
WORKDIR /app

COPY --from=builder /app/backend /app
COPY --from=builder /app/frontend/dist /app/public

EXPOSE 3000

CMD ["node", "src/index.js"]
```

**docker-compose.yml**：

```yaml
version: '3.8'

services:
  pulse:
    build: .
    container_name: pulse
    restart: unless-stopped
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data          # SQLite 数据持久化
      - /var/run/docker.sock:/var/run/docker.sock:ro  # Docker API
      - /usr/local/bin/pm2:/usr/local/bin/pm2:ro      # PM2 命令
    environment:
      - NODE_ENV=production
      - PORT=3000
      - DB_PATH=/app/data/pulse.db
      - MONITOR_INTERVAL=3000     # 监控采集间隔 (ms)
    privileged: true               # 获取系统信息需要
```

#### 方式三：二进制打包（最轻量）

```bash
# 使用 pkg 打包成可执行文件
npm install -g pkg

# 打包
pkg backend/package.json --targets node18-win-x64,node18-macos-x64,node18-linux-x64

# 生成:
# pulse-win.exe, pulse-macos, pulse-linux
```

### 5.2 部署要求

| 要求 | 最低配置 |
|------|----------|
| **操作系统** | Windows 10+, macOS 10.15+, Linux (kernel 3.10+) |
| **CPU** | 1 核心 |
| **内存** | 256 MB |
| **磁盘** | 50 MB + 数据空间 |
| **Node.js** | >= 18.x（源码部署） |
| **Docker** | 可选（如需容器管理） |
| **PM2** | 可选（如需 PM2 管理） |

---

## 6. 项目结构

```
pulse/
├── .github/
│   └── workflows/                # GitHub Actions CI/CD
│       ├── test.yml
│       └── release.yml
│
├── backend/
│   ├── src/
│   │   ├── index.ts              # 入口文件
│   │   ├── app.ts                # Express 应用配置
│   │   ├── routes/
│   │   │   ├── index.ts          # 路由注册
│   │   │   ├── metrics.ts        # 监控接口
│   │   │   ├── docker.ts         # Docker 接口
│   │   │   ├── processes.ts      # 进程接口
│   │   │   └── settings.ts       # 设置接口
│   │   ├── controllers/
│   │   │   ├── metrics.controller.ts
│   │   │   ├── docker.controller.ts
│   │   │   └── process.controller.ts
│   │   ├── services/
│   │   │   ├── metrics.service.ts    # 系统信息采集
│   │   │   ├── docker.service.ts     # Docker 操作
│   │   │   ├── pm2.service.ts        # PM2 操作
│   │   │   └── scheduler.service.ts  # 定时任务
│   │   ├── models/
│   │   │   ├── metrics.model.ts
│   │   │   ├── settings.model.ts
│   │   │   └── audit.model.ts
│   │   ├── database/
│   │   │   ├── index.ts          # 数据库连接
│   │   │   └── migrations/       # 数据库迁移
│   │   │       ├── 001_init.sql
│   │   │       └── 002_add_alerts.sql
│   │   ├── middleware/
│   │   │   ├── auth.ts           # 认证中间件（可选）
│   │   │   ├── logger.ts         # 日志中间件
│   │   │   └── errorHandler.ts   # 错误处理
│   │   ├── utils/
│   │   │   ├── logger.ts         # 日志工具
│   │   │   └── constants.ts      # 常量定义
│   │   └── types/
│   │       └── index.ts          # TypeScript 类型定义
│   ├── tests/
│   │   ├── unit/
│   │   └── integration/
│   ├── public/                   # 前端构建产物
│   ├── data/                     # SQLite 数据文件
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── .eslintrc.js
│
├── frontend/
│   ├── src/
│   │   ├── main.ts               # 入口文件
│   │   ├── App.vue               # 根组件
│   │   ├── router/
│   │   │   └── index.ts          # 路由配置
│   │   ├── stores/
│   │   │   ├── index.ts          # Pinia 配置
│   │   │   ├── metrics.ts        # 监控数据 store
│   │   │   ├── docker.ts         # Docker store
│   │   │   └── processes.ts      # 进程 store
│   │   ├── views/
│   │   │   ├── Dashboard.vue     # 仪表盘
│   │   │   ├── Docker.vue        # Docker 管理
│   │   │   ├── Processes.vue     # 进程管理
│   │   │   └── Settings.vue      # 系统设置
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Header.vue
│   │   │   │   ├── Sidebar.vue
│   │   │   │   └── MetricCard.vue
│   │   │   ├── charts/
│   │   │   │   ├── CPUChart.vue
│   │   │   │   ├── MemoryChart.vue
│   │   │   │   ├── NetworkChart.vue
│   │   │   │   └── DiskChart.vue
│   │   │   └── docker/
│   │   │       ├── ContainerList.vue
│   │   │       └── ContainerDetail.vue
│   │   ├── api/
│   │   │   ├── index.ts          # API 配置
│   │   │   ├── metrics.ts
│   │   │   ├── docker.ts
│   │   │   └── processes.ts
│   │   ├── utils/
│   │   │   ├── format.ts         # 格式化工具
│   │   │   └── websocket.ts      # WebSocket 连接（预留）
│   │   └── types/
│   │       └── index.ts          # TypeScript 类型
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── .eslintrc.js
│
├── docs/
│   ├── API.md                    # API 文档
│   ├── DEPLOY.md                 # 部署指南
│   └── DEVELOPMENT.md            # 开发指南
│
├── docker-compose.yml            # Docker Compose 配置
├── Dockerfile                    # Docker 构建文件
├── README.md                     # 项目说明
├── LICENSE                       # MIT 协议
├── .gitignore
└── .cursorrules                  # Cursor 规则（已提交）
```

---

## 7. 性能要求与优化

### 7.1 性能指标

| 指标 | 目标值 |
|------|--------|
| 前端首屏加载 | < 2s |
| API 响应时间 | < 200ms (P95) |
| 监控数据采集延迟 | < 5s |
| 内存占用 | < 100MB |
| CPU 占用（空闲时） | < 5% |
| 并发用户数 | >= 10 |

### 7.2 优化策略

| 优化点 | 方法 |
|--------|------|
| **前端加载** | 路由懒加载、组件按需引入 |
| **图表渲染** | ECharts 数据增量更新 |
| **API 响应** | 数据缓存、压缩传输 |
| **数据库查询** | 索引优化、数据分页 |
| **监控采集** | 智能采样、聚合存储 |
| **静态资源** | Gzip 压缩、CDN 加速 |

---

## 8. 安全方案

| 安全层面 | 措施 |
|----------|------|
| **访问控制** | 基础用户名/密码认证（可选） |
| **API 安全** | JWT Token / Session |
| **输入验证** | 参数校验、防止注入 |
| **权限隔离** | Docker 命令需 socket 权限检查 |
| **日志审计** | 记录所有关键操作 |
| **数据传输** | HTTPS 支持 |
| **敏感信息** | .env 管理，不提交到 Git |

---

## 10. 开源合规

### 10.1 开源协议

- **主项目**：MIT License
- **第三方库**：遵循各自协议

### 10.2 依赖清单

| 依赖 | 协议 | 兼容性 |
|------|------|--------|
| Vue 3 | MIT | ✅ |
| Express | MIT | ✅ |
| better-sqlite3 | MIT | ✅ |
| systeminformation | MIT | ✅ |
| Element Plus | MIT | ✅ |
| ECharts | Apache-2.0 | ✅ |

---

## 11. 参考资源

- [Vue 3 官方文档](https://vuejs.org/)
- [Express 官方文档](https://expressjs.com/)
- [better-sqlite3 文档](https://github.com/WiseLibs/better-sqlite3)
- [systeminformation 文档](https://systeminformation.io/)
- [ECharts 文档](https://echarts.apache.org/)
- [PM2 API 文档](https://pm2.keymetrics.io/docs/usage/pm2-api/)
- [Docker Engine API](https://docs.docker.com/engine/api/)

---

## 12. 附录

### 12.1 环境变量配置

```env
# 应用配置
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# 数据库配置
DB_PATH=./data/pulse.db

# 监控配置
MONITOR_INTERVAL=3000          # 采集间隔 (ms)
DATA_RETENTION_DAYS=30         # 数据保留天数

# 认证配置（可选）
AUTH_ENABLED=false
JWT_SECRET=your-secret-key

# Docker 配置
DOCKER_SOCKET=/var/run/docker.sock

# PM2 配置
PM2_BIN=pm2
```

### 12.2 Cursor 规则文件（.cursorrules）

```markdown
# Pulse 项目开发规范

## 技术栈
- 前端: Vue 3 + Vite + Element Plus + ECharts + Pinia
- 后端: Node.js + Express + TypeScript
- 数据库: SQLite (better-sqlite3)
- 系统信息: systeminformation

## 编码规范
- 使用 TypeScript 严格模式
- 使用 ESLint + Prettier
- 前端组件使用组合式 API (Composition API)
- 后端使用 MVC 分层架构

## Git 规范
- 提交信息使用前缀: feat | fix | docs | style | refactor | test | chore
- 示例: "feat: 添加 CPU 监控功能"

## 项目沟通
- 用中文回答我的问题
- 代码注释用英文
- 提供完整可运行的代码
```

