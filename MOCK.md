# H5 离线包流程对照

左侧是 node-playground 的模拟实现，右侧链接指向本机 `../github/hybrid-app/native-app/src/hybrid/` 下的源码。

| 步骤 | Node 模拟 | Native 实现 |
| --- | --- | --- |
| 1. 下载 | [downloadZip](src/download-zip/index.ts#L8) 根据 [业务配置](src/h5-biz-url/index.ts) 选择 ZIP 地址。 | [bundle.ts · downloadArchive](../github/hybrid-app/native-app/src/hybrid/bundle.ts#L51) 用 fetch 分块读取响应，写入临时 ZIP 并上报进度。 |
| 2. 解压 | [extractZip](src/extract-zip/index.ts#L8) 调用系统 unzip 或 tar.exe，解压到临时目录后复制到目标目录。 | [archive.ts · readBundleArchive](../github/hybrid-app/native-app/src/hybrid/archive.ts#L63) 用 fflate 的 unzipSync 在内存中解压。[bundle.ts · installBundle](../github/hybrid-app/native-app/src/hybrid/bundle.ts#L125) 将通过校验的文件写入暂存目录。 |
| 3. 校验 | [verifyH5Package](src/verify-h5-package/index.ts#L4) 检查根目录的 index.html 是否为非空文件。 | 新包在 [archive.ts](../github/hybrid-app/native-app/src/hybrid/archive.ts#L102) 检查同一条件。已安装目录由 [bundle.ts · hasIndex](../github/hybrid-app/native-app/src/hybrid/bundle.ts#L14) 检查。 |
| 4. 起服务 | [serveH5](src/local-http-server/index.ts#L35) 提供 files/h5-dir 下的资源，[server.listen](src/local-http-server/index.ts#L117) 监听 127.0.0.1:7078。 | [site-server.ts · openBundle](../github/hybrid-app/native-app/src/hybrid/site-server.ts#L28) 启动或复用静态服务，监听 127.0.0.1:17982，返回带时间戳的 index.html 地址。 |

## 从入口跟踪执行顺序

- **Node** 的 [main.ts](src/main.ts#L8) 串联下载、解压和校验，通过后将资源复制到 `files/h5-dir/user-center/`。第 4 步需单独运行 `pnpm serve:h5`。
- **Native** 的 [hybrid-screen.tsx](../github/hybrid-app/native-app/src/hybrid/hybrid-screen.tsx#L82) 有下载地址时调用 [installBundle](../github/hybrid-app/native-app/src/hybrid/bundle.ts#L111)，安装完成后调用 openBundle。已有可用包且无需更新时，直接打开已安装目录。

Native 的校验贯穿解压过程。[解压过滤逻辑](../github/hybrid-app/native-app/src/hybrid/archive.ts#L71) 会拒绝不安全路径、重复路径和解压后超过 96 MB 的包，[解压后](../github/hybrid-app/native-app/src/hybrid/archive.ts#L97) 还会核对文件长度和 CRC32。写入暂存目录后，[目录切换逻辑](../github/hybrid-app/native-app/src/hybrid/bundle.ts#L139) 保留旧版本，以便切换失败时恢复。
