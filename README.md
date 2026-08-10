# Pulse

轻量级系统监控与 Docker / PM2 管理工具。

## 功能特性

- CPU / 内存 / 磁盘 / 网络监控与进程下钻（开发中）
- PM2 业务进程管理（开发中）
- Docker 镜像与容器管理（开发中）

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite + TypeScript + Pinia + Element Plus |
| 后端 | Node.js + Express + TypeScript |
| 数据库 | SQLite（后续接入） |

当前版本见根目录 `package.json` 的 `version`（页面左上角同步展示）。

## 目录结构

```
pulse/
├── backend/     # API 服务
├── frontend/    # Web 界面
└── docs/        # 需求与技术方案
```

## 开发

```bash
# 安装依赖（在仓库根目录）
npm install

# 启动后端（默认 :3000）
npm run dev:backend

# 启动前端（默认 :5173，已代理 /api）
npm run dev:frontend
```

> 请按需由开发者自行启动进程；Agent 默认不会擅自启动前后端。

## License

MIT
