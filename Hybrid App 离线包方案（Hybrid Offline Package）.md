# Hybrid Container（混合应用容器）

## 1. 架构概述

基于 Native App + Local HTTP Server + WebView + JS Bridge 构建通用的 Hybrid Container。

Native App 负责 H5 离线包的下载、解压、版本管理、静态资源托管以及 Native API 的提供。

H5 应用采用标准 Web 技术独立开发，无需引入额外的 DSL 或专用编译规范。

## 2. 整体架构

```text
Native App
├── Package Manager
│   ├── Download
│   ├── Verify
│   ├── Extract
│   └── Version Management
│
├── File System
│   ├── app-a/
│   │   ├── index.html
│   │   └── assets/
│   ├── app-b/
│   └── app-c/
│
├── Local HTTP Server
│   ├── /app-a/ → app-a/
│   ├── /app-b/ → app-b/
│   └── /app-c/ → app-c/
│
├── WebView
│
└── JS Bridge
    └── Native APIs
```

## 3. 核心模块

| 模块              | 职责                                   |
| ----------------- | -------------------------------------- |
| Hybrid Container  | 提供统一的 H5 应用运行环境             |
| Package Manager   | 离线包下载、校验、解压、更新及版本管理 |
| File System       | 持久化存储 H5 静态资源                 |
| Local HTTP Server | 托管多个 H5 应用的 dist 目录           |
| WebView           | 解析 HTML、执行 JavaScript、渲染页面   |
| JS Bridge         | 实现 H5 与 Native App 双向通信         |

## 4. H5 应用交付流程

```text
H5 Development
      ↓
Vite Build
      ↓
dist
      ↓
ZIP Package
      ↓
Remote Server / CDN
      ↓
Native Download
      ↓
Verify & Extract
      ↓
Local File System
      ↓
Local HTTP Server
      ↓
WebView
```

## 5. 多应用托管

一个 Local HTTP Server 可以同时托管多个独立的 H5 应用，无需为每个应用启动独立的 HTTP Server。

```text
http://127.0.0.1:8080/app-a/
http://127.0.0.1:8080/app-b/
http://127.0.0.1:8080/app-c/
```

每个 H5 应用均可拥有独立的：

- Git Repository
- Technology Stack
- Build Process
- Release Process
- ZIP Package
- Version Management
- Business Logic

离线包的存储数量与 WebView 的运行数量相互独立。

WebView 根据业务需要按需创建、复用和销毁。

## 6. H5 构建规范

推荐使用 Vue3 + Vite + TypeScript。

为了支持不同的资源挂载路径，Vite 使用相对路径构建：

```ts
export default defineConfig({
  base: "./",
  plugins: [vue()],
});
```

如果 H5 应用始终挂载在 HTTP Server 根目录，则可以保留 Vite 默认的 `base: "/"`。

如果应用具有固定的挂载路径，也可以使用 `base: "/app-a/"`。

路由推荐使用 Hash Router，History Router 则需要额外处理挂载路径及 SPA fallback。

## 7. 安全与生命周期管理

- Local HTTP Server 仅监听 `127.0.0.1`。
- 下载后校验离线包的完整性与可信性。
- 解压时防止 ZIP Slip 路径穿越。
- 新版本校验通过后再切换，保留旧版本用于回滚。
- WebView 按需创建，避免长期持有大量实例。
- JS Bridge 统一管理 Native API 及调用权限。
- JS Bridge 仅允许可信页面调用 Native API。
- 不同 H5 应用如需安全隔离，应采用独立 Origin，而非仅通过 URL 路径区分。
- 动态下发及更新 H5 应用需要遵守应用商店相关政策。

## 8. 架构优势

### 标准化

H5 应用采用标准 Web 技术，无需额外学习专用 DSL、组件体系或编译规范。

### 跨平台

Android 和 iOS 可以共享同一份 H5 应用产物。

### 模块化

Native Container 与 H5 业务应用解耦，各业务应用独立开发和维护。

### 离线化

静态资源下载完成后，可以在无网络环境下加载。

业务接口是否支持离线使用，由具体业务决定。

### 动态更新

H5 资源可以独立下载、更新和回滚，无需重新安装 Native App，但需遵守应用商店相关政策。

### 多应用支持

通过统一的 Local HTTP Server 和 WebView 管理机制，运行多个独立的 H5 应用。

### 模板化

Native Container、Package Manager、Local HTTP Server 和 JS Bridge 可以作为基础设施长期复用。

## 9. 设计理念

Native App 负责提供基础设施，H5 负责实现业务。

```text
Native App = Infrastructure

H5 App = Business
```

通过 Hybrid Container 统一封装：

- File System
- Package Management
- Version Management
- Local HTTP Server
- WebView Lifecycle
- JS Bridge
- Native APIs

使业务开发者能够专注于标准 Web 应用开发，而无需重复处理 Native 层的基础设施。

最终形成一套基于标准 Web 技术的自建小程序容器架构。

## 10. 技术选型

| Layer           | Technology               |
| --------------- | ------------------------ |
| Native App      | React Native + Expo      |
| H5 App          | Vue3 + Vite + TypeScript |
| Package         | ZIP                      |
| Storage         | Native File System       |
| Resource Server | Local HTTP Server        |
| UI Runtime      | Native WebView           |
| Communication   | JS Bridge                |
| Distribution    | HTTP Server / CDN        |

具体 Native Module、Local HTTP Server 实现及离线包管理协议，后续通过技术验证确定。
