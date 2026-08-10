# Pulse

轻量级系统监控与 Docker / PM2 管理工具。

## 功能特性

- CPU / 内存 / 磁盘 / 网络监控与进程下钻
- PM2 业务进程管理
- Docker 镜像与容器管理（开发中）

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite + TypeScript + Pinia + Element Plus |
| 后端 | Node.js + Express + TypeScript（托管 client/dist 静态资源） |
| 配置 | dotenv |
| 数据库 | SQLite（后续接入） |

当前版本见根目录 `package.json` 的 `version`（页面左上角同步展示）。

## 目录结构

```
pulse/
├── server/      # API 服务（生产同时托管 client 构建产物）
├── client/      # Web 界面
│   └── dist/    # 构建产物
└── docs/        # 需求与技术方案
```

## 生产：单服务启动

```bash
npm install
npm run build   # 构建 client → client/dist，并编译 server
npm start       # 仅启动 server，默认 http://localhost:3000
```

## 开发：前后端分离

```bash
npm install
npm run dev:server    # :3000
npm run dev:client    # :5173，已代理 /api
```

> Agent 默认不会擅自启动前后端进程。

## License

MIT
