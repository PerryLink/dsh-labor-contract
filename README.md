# dsh-labor-contract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 零运行时依赖、仅本地纯文本/CSV 处理、无网络请求
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,870**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-labor-contract)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

![dsh-labor-contract 工具结果卡片截图](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)


### 装完后第一句试试

> 帮我核对这份劳动合同的必备条款、试用期上限和试用期工资比例，再把 6 名员工的合同批量查一遍到期和试用期问题。

## 简介

`dsh-labor-contract` 是面向 DeepSeek Harness 的本地劳动合同核对插件。它帮助 HR、法务与行政团队离线审查单份纯文本劳动合同的 9 项法定必备条款、试用期时长上限（0 / 1 / 2 / 6 个月）与试用期工资比例（整数分计算 ≥80%），并支持按 7 列 CSV 批量排查员工合同到期与试用期异常，最终导出带 SHA-256 校验值的 RFC 4180 问题清单 CSV。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. 最小配置（`cordis.patch.yml`，无需额外配置键）：

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. 运行随包样例验证：

```sh
node samples/quickstart/run.mjs --check
```

卸载命令：`dsh plugin --profile web remove dsh-labor-contract`。

**首跑对话示例**：*「用 `labor_check` 核查这份劳动合同草稿，列出 9 项必备条款缺项、试用期上限与试用期工资是否达标。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **9 项必备条款逐项核查**：`labor_check` 将合同必备条款归类为 `present`、`attention` 或 `missing`，并附带 `disclaimer_zh` 声明。
- **试用期上限与工资底线校验**：按合同期限精确核对 0 / 1 / 2 / 6 个月试用期上限（含边界日），以整数分计算试用期工资是否达到转正工资的 80%，并提示竞业限制月补偿与 2 年上限。
- **员工台账批量巡检**：`labor_batch` 读取 7 列 UTF-8 CSV，按 `as_of`（默认当日）标出 90 天内到期（`CONTRACT_EXPIRING`）、已过期（`CONTRACT_EXPIRED`）及试用期异常记录。
- **可追溯 CSV 导出**：`labor_export` 将问题清单导出为 RFC 4180 CSV 至 `$DSH_HOME/dsh-labor-contract/exports/`，文件名严格限制在 `[A-Za-z0-9._-]` 并返回文件 `sha256`。

## 工作原理

![dsh-labor-contract 核对流程图](docs/assets/dsh-labor-contract-flow-v5-light.svg)

单份合同纯文本经 `labor_check` 解析条款与数值规则；批量台账经 `labor_batch` 逐行比对日期与薪资字段；需要留档交接时由 `labor_export` 写入受限导出目录并生成校验摘要。

![dsh-labor-contract quickstart 终端输出](docs/assets/quickstart.png)

## 命令、工具与界面

本插件为纯 Host 工具插件，不注册斜杠命令、Web 路由或客户端 UI 面板，共提供 3 个工具：

| 工具 | 风险级别 | 说明 |
|---|---|---|
| `labor_check` | R0 只读 | 核对单份劳动合同纯文本的 9 项必备条款、试用期上限、试用期工资比例与竞业限制提示 |
| `labor_batch` | R0 只读 | 批量核查 7 列 UTF-8 员工合同 CSV 的到期预警与试用期合规问题 |
| `labor_export` | R1 本地写 | 将核查问题清单导出为 RFC 4180 CSV 并返回路径与 `sha256` |

详细字段与参数约定见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件无 Schemastery 配置键，装入即用；可通过环境变量 `DSH_HOME` 控制默认导出父目录（`$DSH_HOME/dsh-labor-contract/exports/`）。完整环境变量、CSV 列规范与工具参数见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地零外联**：零外部运行时依赖，不联网、不调用外部模型；输入文本与 CSV 仅在内存中只读解析，仅 `labor_export` 写入 `$DSH_HOME/dsh-labor-contract/exports/`。
- **输入格式限制**：仅处理纯文本（UTF-8）与 7 列 CSV，不支持直接解析 PDF、DOCX 或扫描件 OCR。
- **法律边界**：工具基于确定性文本与算术规则辅助初筛，结果不构成正式法律意见或劳动仲裁结论，敏感条款请由专业法务复核。

## 兼容性

| 维度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 运行时依赖 | 无（零运行时依赖） |
| 平台 | 所有支持 DSH 的桌面与服务器环境（纯 ESM） |

## 扩展与进阶

- **指定基准日回溯巡检**：调用 `labor_batch` 时传入 `as_of`（如 `2026-12-31`），可提前模拟季度末或年度末的续签到期窗口。
- **与文档工具链配合**：可先由外部工具将 Word/PDF 合同转为纯文本，再交由 `labor_check` 执行条款与薪资核验。

## FAQ

**为什么试用期工资比例要用整数分计算？**  
使用整数分可避免浮点数精度误差导致临界值（如刚好 80%）误报。

**`labor_batch` 的 90 天到期预警可以自定义基准日期吗？**  
可以。传入可选参数 `as_of`（`YYYY-MM-DD`）即可按指定日期计算 `CONTRACT_EXPIRING` 与 `CONTRACT_EXPIRED`。

**导出文件名有什么限制？**  
为防止路径穿越，`labor_export` 仅接受匹配 `[A-Za-z0-9._-]` 的文件名，并固定写入 `$DSH_HOME/dsh-labor-contract/exports/`。

## 生态与互操作

- 所有工具统一使用 `labor_*` 命名空间，不与内置工具或其他插件冲突；可与 [dsh-payroll-audit](https://github.com/PerryLink/dsh-payroll-audit)、[dsh-attendance-check](https://github.com/PerryLink/dsh-attendance-check)、[dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause) 协同使用。
- 完整 99 个 PerryLink DSH 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依次执行 `lint`、`typecheck`、`test` 与验收门禁 `gate`。本项目采用 [Apache License 2.0](LICENSE) 开源，另见 `NOTICE` 与 `THIRD-PARTY-NOTICES`。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
<!-- /automd:footer -->
