# dsh-labor-contract 截图分镜（Screenshot Storyboard）

## 已有实拍与配图清单

- `docs/assets/dsh-labor-contract-tool-card-2026-12-13.png`：DSH Web UI 工具结果卡片实拍（已嵌入 11 语 README）。
- `docs/assets/dsh-labor-contract-flow-v5-light.svg`：`labor_check` → `labor_batch` → `labor_export` 核对流程图（已嵌入 11 语 README）。
- `docs/assets/quickstart.png`：`node samples/quickstart/run.mjs --check` 终端输出实拍（已嵌入 11 语 README）。

## 市场三图建议分镜（1440×900，脱敏样例数据）

1. **图 1（主图 / 单份合同体检）**：在 DSH Web UI 中运行 `labor_check` 检查 `samples/quickstart/input/labor-contract.txt`，清晰展示 9 项必备条款的 `present` / `attention` / `missing` 状态、试用期上限判定与 80% 工资下限核算结果。
2. **图 2（批量台账巡检）**：运行 `labor_batch` 检查 6 名员工合成 CSV，突出展示 `CONTRACT_EXPIRING`（90 天内到期）、`CONTRACT_EXPIRED` 与试用期超限行号。
3. **图 3（可追溯导出）**：调用 `labor_export` 输出至 `$DSH_HOME/dsh-labor-contract/exports/`，展示返回的受限路径与 `sha256` 校验摘要。
