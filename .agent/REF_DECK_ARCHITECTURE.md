# Antigravity-Deck 底层移植可行性调研报告

> 调研对象：`https://github.com/tysonnbt/Antigravity-Deck`（只读源码拆解）  
> 对照对象：本地 `antigravity_phone_chat`（`c:\Users\dzs\Desktop\12345\antigravity_phone_chat`）  
> 本机实测环境：Windows 11 + **Antigravity `2.36.0`**（`Antigravity.exe` `ProductVersion 2.36.0.0`）

---

## 1. 底层连接与鉴权机制（如何绕开 CDP 9000 端口）

### 1.1 `Antigravity-Deck` 的发现与鉴权流程
- **核心文件与函数**：
  - `src/detector.js`：`detectLanguageServers()`、`detectPorts(pid)`、`findApiPort(ports, csrfToken)`、`locateHub()`、`getTrackedWorkspaceUris(hub)`、`init()`
  - `src/api.js`：`resolveConn()`、`callApi()`、`callApiBinary()`、`callApiStream()`、`callApiFireAndForget()`
- **Windows 自动发现链路（Hub 模式，零 CDP）**：
  1. **进程扫描**：`detectLanguageServers()` 调用 `powershell` 执行 `Get-CimInstance Win32_Process -Filter "Name LIKE '%language_server%'"` 提取 `ProcessId` 与 `CommandLine`。
  2. **提取鉴权 Token**：用正则 `--csrf_token[=\s]+([a-f0-9-]+)` 强制匹配命令行中的 CSRF Token（代码中 `if (pidMatch && csrfMatch)` 为硬性准入条件）。
  3. **端口探测**：`detectPorts(pid)` 执行 `netstat -ano` 过滤该 PID 处于 `LISTENING` 状态的本地端口。
  4. **协议探测与握手**：`findApiPort()` 并发向各端口发送 Connect Protocol 请求 `POST /exa.language_server_pb.LanguageServerService/GetUserStatus`，同时探测 `https://127.0.0.1`（`rejectUnauthorized: false`）、`https://[::1]`、`http://127.0.0.1`，请求头携带：
     - `Connect-Protocol-Version: 1`
     - `X-Codeium-Csrf-Token: <csrfToken>`
  5. **虚拟工作区枚举**：定位 Hub 后调用 `GetWorkspaceInfos` 拿到所有跟踪的工作区 URI，构造成 `lsInstances` 虚拟实例列表。

### 1.2 版本前置条件与本机实测核对（⚠️ 发现重大阻塞）
- **Deck 官方前提**：要求 Antigravity **`2.0.11+`**（Hub 架构，单 `language_server` 服务所有工作区），且假设命令行明文传入 `--csrf_token`。
- **本机 Antigravity `2.36.0` 实测结果**：
  - 本机运行中的进程为 `language_server.exe`（`PID 7628`），监听端口 `127.0.0.1:63428 / 55532 / 55531`。
  - **实测命令行参数**（关键片段）：
    ```text
    --standalone --override_ide_name antigravity --subclient_type hub --override_ide_version 2.36.0
    --https_server_port 0 --app_data_dir antigravity --enable_sidecars
    --host_bridge_url=http://127.0.0.1:55530 --read_host_bridge_token_from_stdin
    ```
  - **核心发现**：Antigravity `2.36.0` **已移除命令行 `--csrf_token`**，改为通过标准输入传递 `--read_host_bridge_token_from_stdin` 并配合 `--host_bridge_url`。
  - **直接后果**：`Antigravity-Deck` 原版代码在本机直接运行时，`detectLanguageServers()` 会因为匹配不到 `--csrf_token` 而返回 **0 个实例（无法连接）**。

---

## 2. 历史会话列表与实时对话流（替代 DOM 抓取的关键）

### 2.1 历史列表与点击秒开机制
| 能力 | 核心文件与函数 | 底层协议 / 实现机制 |
|---|---|---|
| 项目与全部历史会话列表 | `src/jetbox.js`：`startSummariesStream()`、`startProjectsStream()`、`fetchProject()` | 通过 `src/ls-client.js` 直连 Connect 服务端流 `JetboxSubscribeToSummaries` 与 `ProjectUpdatesStream` + `ReadProject`，内存维护全量项目→会话映射，变更时广播 WS `conversations_updated`（不读 SQLite、不点桌面 DOM）。 |
| 点击会话秒开完整历史 | `src/ws.js`：`setupWebSocket()` (`set_conversation`)<br>`src/step-cache.js`：`ensureCached()`、`fetchAllSteps()` | 前端发 WS `set_conversation`，后端直接从内存缓存或调用 `GetCascadeTrajectorySteps` 拉取结构化 Steps 并下发 `steps_init`。 |
| 超长对话突破 600 步截断 | `src/step-cache.js`：`fetchAllSteps()`<br>`src/api.js`：`callApiBinary()`<br>`src/protobuf.js`：`encodeStepsRequest()`、`decodeBinarySteps()` | **JSON + Binary Protobuf 混合策略**：Antigravity LS 的 JSON 接口存在 ~598 步上限且常忽略 `startIndex`；Deck 检测到截断时自动切换 `Content-Type: application/proto` 二进制分页拉取并用 `protobufjs` 解码，同时用滑动窗口（`STEP_WINDOW_SIZE = 500`）控内存。 |

### 2.2 实时对话流与执行态推送
- **双通道混合架构**：
  1. **状态流推送**：`src/ls-stream.js` (`subscribeAgentState` 订阅 `StreamAgentStateUpdates`，Connect 5 字节信封拆包) + `src/poller.js` (`startCascadeSSE` 订阅 `StreamCascadeReactiveUpdates` 实时捕获 `WAITING_FOR_USER` 等状态跃迁)。
  2. **自适应尾部轮询**：`src/poller.js` (`startPolling`、`adjustPollRate`、`pollConversation`) 活跃期 `FAST_POLL_INTERVAL = 1000ms`、空闲期 `SLOW_POLL_INTERVAL = 5000ms`，仅增量拉取当前会话最后 20 个 Step 并做 JSON 深度对比，通过 `src/ws.js` 按 `conversationId` 精准广播：
     - `step_updated`（单步内容变化，如 `Thinking` 流式增长、工具输出更新）
     - `steps_new`（新增 Step，如工具调用、代码 Diff）
     - `cascade_status`（`RUNNING` / `WAITING_FOR_USER` / `IDLE`）
  3. **Token / 额度统计**：`src/routes/cascade.js` 直接透传 LS RPC：`GetCascadeTrajectoryGeneratorMetadata`（单会话 Token 消耗）与 `GetUserStatus` / `GetProfileData`（账号与配额）。

---

## 3. 写入与控制链路（全链路 LS RPC，零 CDP 回退）

| 操作 | 核心文件与路由/函数 | 底层 LS RPC 方法 | 是否回退 CDP/DOM |
|---|---|---|---|
| 新建对话 | `src/cascade.js`：`startCascade()`<br>`src/routes/cascade.js`：`/api/cascade/start` | `StartCascade`（可传 `workspaceUris` 绑定项目） | 否（纯 RPC） |
| 发送消息 / 传图 / 切模型 | `src/cascade.js`：`sendMessage()`<br>`src/routes/cascade.js`：`/api/cascade/send` & `/submit` | `SendUserCascadeMessage`（服务端流，fire-and-forget；内嵌 `media[]` 传图，请求体携带 `planModel` / `requestedModel` 切模型） | 否（纯 RPC） |
| 停止生成 | `src/routes/cascade.js`：`/api/cascade/:id/cancel` | `CancelCascadeInvocation` | 否（纯 RPC） |
| 工具审批 (`Allow / Reject` / 动态权限) | `src/routes/cascade.js`：`/api/cascade/:id/accept` & `/gate`<br>`src/interaction-options.js`：`buildPermissionOptions()` | `HandleCascadeUserInteraction`（流式 RPC，fire-and-forget；服务端按 IDE Webview 逻辑动态生成 `allow once / project / global / deny` 选项） | 否（纯 RPC） |
| 自动审批 (Auto-Accept) | `src/poller.js` + `src/auto-accept.js` | 轮询/SSE 捕获 `CORTEX_STEP_STATUS_WAITING` 后自动调 `HandleCascadeUserInteraction` | 否（纯 RPC） |

### 跨设备通知（Web Push）触发与同步消退核查
- **触发机制**：`src/push-service.js` (`handleCascadeStatusPush`、`sendPushToAll`) 使用标准 VAPID `web-push`。当 `poller.js` / `startCascadeSSE()` 检测到状态进入 `CASCADE_RUN_STATUS_WAITING_FOR_USER`（或 `DONE` / `ERROR`）时，提取最后一步摘要并向所有订阅设备推送，携带 `tag: waiting-<convId前8位>`。
- **原窗口操作同步消退**：实查 `frontend/public/sw.js`（144 行）与 `src/push-service.js`（296 行），**Deck 并未实现桌面审批后远程静默关闭手机通知栏（`getNotifications().close()`）**；桌面操作后，LS 状态跃迁会通过 WS `cascade_status` 立即消除网页内审批条，通知栏则依赖用户点击或后续 `cascadeComplete` 推送覆盖（且两者 `tag` 不同，不会自动顶掉旧通知）。

---

## 4. 与本地现有项目 (`antigravity_phone_chat`) 的对照分析

### 4.1 当前本地方案“历史慢、点不进去”的根因定位
扫描本地 `c:\Users\dzs\Desktop\12345\antigravity_phone_chat\server.js`：
1. **`getChatHistory(cdp)`（`server.js:1179-1260`）**：完全依赖 CDP 在桌面 Electron Webview 内**启发式找历史按钮 → 模拟点击 → 硬等 `setTimeout(2000)` → 找搜索框/锚点文本抓 DOM**。Antigravity 2.36 改版后，按钮 tooltip/图标类名变化、面板未展开或虚拟滚动未渲染都会导致抓取超时或列表不全。
2. **`selectChat(cdp, chatTitle)`（`server.js:1381-1460`）**：再次模拟点击历史按钮 → 轮询 15×200ms（最多 3 秒）找弹出面板 → 按标题文本匹配 DOM 节点并模拟点击。任何遮挡、滚动视口外、重名标题或焦点丢失都会直接“点不进去”。
3. **视图同步 `captureSnapshot(cdp)`（`server.js:352`）**：整棵聊天 DOM 树序列化回传再在手机端 `patchChatHtml`，既受限于桌面端当前只打开一个活跃会话（切会话必须强切桌面窗口），也吃满 Electron 渲染线程性能。

### 4.2 两条技术路线评估

| 维度 | 路线 A：局部移植 / 读写分离（推荐思路，但受限于 2.36.0 鉴权验证） | 路线 B：直接部署 `Antigravity-Deck` 平替 |
|---|---|---|
| **核心形态** | 保留本地轻量单进程 Node + 现代深色前端 + 已有实用功能；新增独立 `ls/` 模块接管“历史列表 + 对话读取 + 实时流”，写入/控制仍可平滑过渡或共用 LS RPC。 | 完整部署 Deck（Next.js FE :3000 + Express BE :3500 双进程，外网需配双隧道或反代）。 |
| **保留/丢失功能** | **100% 保留**现有手机端顺手功能：单进程部署 + cpolar 单隧道、扫码配对、屏幕常亮 WakeLock、自定义快捷指令/自定义词条、语音输入、忙碌队列（Prompt Queue）、离线 Webhook 推送（飞书/钉钉/企微等）、工作区文件树 `@` 引用、Git Stage/Commit/Discard、已打磨好的移动端深色 UI。 | **会丢失**：国内 Webhook 推送（Deck 仅 Web Push/Discord，无国内通道）、忙碌状态消息队列、自定义快捷指令/词条、语音输入按钮、Git Stage/Commit/Discard、单端口轻量 cpolar 透传（Deck 需 Next.js 构建+双端口，资源占用高数倍）。 |
| **最小移植文件与依赖** | **最小文件集（约 6~7 个文件）**：`detector.js`、`api.js`、`ls-client.js`、`jetbox.js`、`step-cache.js`、`protobuf.js`（+ 精简 `poller.js`）以及前端新增结构化 Step 渲染器。<br>**新增依赖**：仅 `protobufjs`（其余 HTTP/HTTPS/WS 本项目已内置）。 | 需引入完整 Next.js + React + Tailwind + shadcn/ui + `discord.js` + `web-push` + `zod` + `helmet` 重型栈。 |
| **工作量与风险** | **工作量**：中（后端移植 1~2 天 + 前端结构化 Step 渲染适配 2~3 天）。<br>**核心风险**：**Antigravity `2.36.0` 已移除 `--csrf_token` 命令行参数**，若无官方/合规方式连接 LS，则路线 A 与路线 B 的 LS 层**均无法在 2.36.0 上直连**。 | **工作量**：部署本身低（半天），但二次开发补回国内 Webhook/快捷指令/语音/Git 等功能成本极高。<br>**核心风险**：**同样被 Antigravity `2.36.0` 命令行无 `--csrf_token` 卡死**，原版 Deck 开箱即不可用。 |

---

## 5. 结论与建议

### 5.1 明确结论
1. **先做 15 分钟 POC 验证，暂不急于切架构；一旦 LS 鉴权通路在 2.36.0 跑通，坚决选【路线 A（局部移植 / 读写分离）】**，不建议选路线 B。
   - **选路线 A 的理由**：你当前的 `antigravity_phone_chat` 刚刚完成了现代深色 UI 重构和一整套贴合国内手机挂机场景的专属功能（单端口 cpolar、Webhook、语音、快捷指令、忙碌队列、Git 提交、文件树 `@`），直接切 Deck 会一次性丢掉大量实用能力且引入 Next.js 双进程重包袱。
   - **致命前置风险（本机环境实测）**：本机 **Antigravity `2.36.0`** 的 `language_server.exe`（`PID 7628`）已不再通过命令行暴露 `--csrf_token`，而是使用 `--read_host_bridge_token_from_stdin` + `--host_bridge_url=http://127.0.0.1:55530`。这意味着 **`Antigravity-Deck` 原版发现机制在本机直接失效**（路线 A 和路线 B 都必须先确认 2.36.0 是否有合规可用的 LS 接口或社区最新适配方案）。
   - **其他 Windows 环境风险**：`127.0.0.1` 仅本机回环监听，基本不受 Windows 防火墙拦截；但 `Get-CimInstance` 查询进程命令行在某些高权限场景下需要与 Antigravity 同权限启动 Node。

### 5.2 下一步最小验证实验（POC 3 步走）
在动任何正式业务代码前，建议按以下 3 步做一次极小成本验证：

1. **Step 1（查社区上游适配）**：检索 `Antigravity-Deck` 的最新 Issues / PRs（及近期更新），确认社区是否已经针对 Antigravity `2.3x` 移除 `--csrf_token`（改为 `host_bridge` / stdin token）发布了官方/合规的连接适配方案。
2. **Step 2（无侵入连通性验证）**：在 `scratch/` 写一个 40 行独立只读脚本，验证本机 `PID 7628` 的本地 LS 端口（或 Antigravity 2.36 公开/文档化接口）是否响应 `GetUserStatus` / `JetboxSubscribeToSummaries`：
   - **若通**：立即立项 **路线 A**，先只移植 `jetbox.js` + `step-cache.js` 替换 `getChatHistory` / `selectChat`，彻底解决历史列表慢和点不进去的痛点。
   - **若不通（LS 已收紧为仅允许 IDE 进程通过 stdin token 访问）**：**果断放弃 LS 直连路线**，留在现有 CDP 架构下做针对性修复——改为通过 CDP 直接读取 Antigravity Webview 内部 React 状态/API 或重写适配 2.36.0 DOM 结构的新版 `getChatHistory` / `selectChat`（改动小、100% 稳定可用）。
3. **Step 3（结构化渲染最小闭环）**：仅当 Step 2 跑通时，用 1 个历史会话 ID 测试 `GetCascadeTrajectorySteps`（JSON + Binary 回退）拉取并在手机端渲染单会话只读视图，确认耗时 < 200ms 后再进入正式开发。
