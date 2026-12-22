# `dsh-labor-contract` 配置与参考手册

本文档汇总 `dsh-labor-contract` 的环境变量、3 个工具的参数与输出约定，以及必备条款与试用期校验规则。

## 1. 插件配置与环境变量

本插件无 Schemastery 配置键，在 `cordis.patch.yml` 中仅需插入一行即可使用：

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

| 环境变量 | 默认值 | 说明 |
|---|---|---|
| `DSH_HOME` | 宿主默认目录 | 导出目录父路径，默认写入 `$DSH_HOME/dsh-labor-contract/exports/` |

## 2. 工具清单与参数

| 工具 | 风险 | 参数 | 说明 |
|---|---|---|---|
| `labor_check` | R0 只读 | `contract_text`（纯文本劳动合同） | 检查 9 项法定必备条款（`present` / `attention` / `missing`）、试用期上限（0 / 1 / 2 / 6 个月，含边界日）、试用期工资比例（整数分计算 ≥80%）及竞业限制月补偿与 2 年上限提示，返回 `disclaimer_zh` |
| `labor_batch` | R0 只读 | `csv_text`（UTF-8 CSV）、`as_of`（可选，默认今日 `YYYY-MM-DD`） | 批量核查员工合同台账，识别 90 天内到期（`CONTRACT_EXPIRING`）、已过期（`CONTRACT_EXPIRED`）与试用期异常 |
| `labor_export` | R1 本地写 | `rows` / `filename`（仅允许 `[A-Za-z0-9._-]`） | 将核查问题清单导出为 RFC 4180 CSV 至 `$DSH_HOME/dsh-labor-contract/exports/`，返回路径、行数与文件 `sha256` |

## 3. 批量核查 CSV 字段约定（7 列）

`labor_batch` 接收标准 UTF-8 CSV，表头为以下 7 列：

| 列名 | 格式 / 说明 |
|---|---|
| `employee` | 员工姓名或编号 |
| `position` | 岗位名称 |
| `contract_start` | 合同开始日期（`YYYY-MM-DD`） |
| `contract_end` | 合同结束日期（`YYYY-MM-DD`） |
| `probation_months` | 约定试用期月数（数字） |
| `monthly_salary` | 转正后月薪（数值，内部按整数分计算） |
| `probation_salary` | 试用期月薪（数值，校验是否 ≥ 转正工资 80%） |

## 4. 试用期上限参考规则

- 合同期限不满 3 个月或以完成一定工作任务为期限：试用期上限 `0` 个月。
- 合同期限 3 个月以上不满 1 年：试用期上限 `1` 个月。
- 合同期限 1 年以上不满 3 年：试用期上限 `2` 个月。
- 合同期限 3 年以上或无固定期限：试用期上限 `6` 个月。
