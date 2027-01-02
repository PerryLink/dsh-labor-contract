# 劳动合同体检（`dsh-labor-contract`）

面向 DeepSeek Harness 的纯本地劳动合同初筛插件：一条流程核对单份劳动合同的 9 项法定必备条款、试用期上限（0 / 1 / 2 / 6 个月）与试用期工资 80% 下限（整数分计算），并批量巡检员工合同 CSV 台账的到期与试用期异常，最终导出带 SHA-256 校验值的 RFC 4180 CSV 问题清单。

## 解决什么问题

- **单份草稿漏项难逐条对照**：`labor_check` 将 9 项必备条款归类为 `present`、`attention` 或 `missing`，避免人工通读遗漏。
- **试用期上限与工资底线易算错**：按合同期限精确核对 0 / 1 / 2 / 6 个月上限（含边界日），以整数分核对试用期工资 ≥ 转正工资 80%，并提示竞业限制月补偿与 2 年上限。
- **员工续签窗口分散难跟踪**：`labor_batch` 读取 7 列 UTF-8 CSV，按基准日 `as_of` 识别 90 天内到期（`CONTRACT_EXPIRING`）、已过期（`CONTRACT_EXPIRED`）与试用期异常。
- **复核结论难以留档交接**：`labor_export` 将问题清单导出为 RFC 4180 CSV 至 `$DSH_HOME/dsh-labor-contract/exports/` 并返回 `sha256`。

## 典型使用方式

1. 安装：`dsh plugin --profile web add dsh-labor-contract`
2. 在对话中核对单份合同或批量巡检台账：
   > 帮我核对这份劳动合同的必备条款、试用期上限和试用期工资比例，再把 6 名员工的合同批量查一遍到期和试用期问题。
3. 需要交付留痕时，调用 `labor_export` 导出 CSV 问题清单。

## 安全与边界

- **纯本地离线**：零运行时依赖，不联网、不调用外部大模型；输入文本与 CSV 仅在内存中只读解析，仅 `labor_export` 写入 `$DSH_HOME/dsh-labor-contract/exports/` 且文件名严格限制为 `[A-Za-z0-9._-]`。
- **格式范围**：处理 UTF-8 纯文本与 7 列 CSV，不直接解析 PDF、DOCX 或扫描件 OCR。
- **非法律意见**：基于确定性文本与算术规则辅助 HR/法务初筛，不构成正式法律意见或劳动仲裁结论。
