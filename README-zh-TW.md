# dsh-labor-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 零執行期依賴、僅本機純文字/CSV 處理、無網路請求
<!-- /automd:compat -->

![dsh-labor-contract 工具結果卡片截圖](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

### 裝完後第一句試試

> 幫我核對這份勞動合約的必備條款、試用期上限和試用期工資比例，再把 6 名員工的合約批次查一遍到期和試用期問題。

## 簡介

`dsh-labor-contract` 是面向 DeepSeek Harness 的本機勞動合約核對外掛。它協助 HR、法務與行政團隊離線審查單份純文字勞動合約的 9 項法定必備條款、試用期時長上限（0 / 1 / 2 / 6 個月）與試用期工資比例（整數分計算 ≥80%），並支援按 7 欄 CSV 批次排查員工合約到期與試用期異常，最終匯出附帶 SHA-256 校驗值的 RFC 4180 問題清單 CSV。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. 最小配置（`cordis.patch.yml`，無需額外配置鍵）：

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. 執行隨包範例驗證：

```sh
node samples/quickstart/run.mjs --check
```

解除安裝命令：`dsh plugin --profile web remove dsh-labor-contract`。

**首跑對話範例**：*「用 `labor_check` 核查這份勞動合約草稿，列出 9 項必備條款缺項、試用期上限與試用期工資是否達標。」*

## 核心能力

- **9 項必備條款逐項核查**：`labor_check` 將合約必備條款歸類為 `present`、`attention` 或 `missing`，並附帶 `disclaimer_zh` 聲明。
- **試用期上限與工資底線校驗**：依合約期限精確核對 0 / 1 / 2 / 6 個月試用期上限（含邊界日），以整數分計算試用期工資是否達到轉正工資的 80%，並提示競業限制月補償與 2 年上限。
- **員工台帳批次巡檢**：`labor_batch` 讀取 7 欄 UTF-8 CSV，依 `as_of`（預設當日）標出 90 天內到期（`CONTRACT_EXPIRING`）、已過期（`CONTRACT_EXPIRED`）及試用期異常紀錄。
- **可追溯 CSV 匯出**：`labor_export` 將問題清單匯出為 RFC 4180 CSV 至 `$DSH_HOME/dsh-labor-contract/exports/`，檔名嚴格限制在 `[A-Za-z0-9._-]` 並回傳檔案 `sha256`。

## 工作原理

![dsh-labor-contract 核對流程圖](docs/assets/dsh-labor-contract-flow-v5-light.svg)

單份合約純文字經 `labor_check` 解析條款與數值規則；批次台帳經 `labor_batch` 逐列比對日期與薪資欄位；需要留檔交接時由 `labor_export` 寫入受限匯出目錄並產生校驗摘要。

![dsh-labor-contract quickstart 終端輸出](docs/assets/quickstart.png)

## 命令、工具與介面

本外掛為純 Host 工具外掛，不註冊斜線命令、Web 路由或用戶端 UI 面板，共提供 3 個工具：

| 工具 | 風險級別 | 說明 |
|---|---|---|
| `labor_check` | R0 唯讀 | 核對單份勞動合約純文字的 9 項必備條款、試用期上限、試用期工資比例與競業限制提示 |
| `labor_batch` | R0 唯讀 | 批次核查 7 欄 UTF-8 員工合約 CSV 的到期預警與試用期合規問題 |
| `labor_export` | R1 本機寫入 | 將核查問題清單匯出為 RFC 4180 CSV 並回傳路徑與 `sha256` |

詳細欄位與參數約定見 [docs/configuration.md](docs/configuration.md)。

## 配置

本外掛無 Schemastery 配置鍵，裝入即用；可透過環境變數 `DSH_HOME` 控制預設匯出父目錄（`$DSH_HOME/dsh-labor-contract/exports/`）。完整環境變數、CSV 欄位規範與工具參數見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本機零外連**：零外部執行期依賴，不聯網、不呼叫外部模型；輸入文字與 CSV 僅在記憶體中唯讀解析，僅 `labor_export` 寫入 `$DSH_HOME/dsh-labor-contract/exports/`。
- **輸入格式限制**：僅處理純文字（UTF-8）與 7 欄 CSV，不支援直接解析 PDF、DOCX 或掃描件 OCR。
- **法律邊界**：工具基於確定性文字與算術規則輔助初篩，結果不構成正式法律意見或勞動仲裁結論，敏感條款請由專業法務覆核。

## 兼容性

| 維度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 執行期依賴 | 無（零執行期依賴） |
| 平台 | 所有支援 DSH 的桌面與伺服器環境（純 ESM） |

## 擴展與進階

- **指定基準日回溯巡檢**：呼叫 `labor_batch` 時傳入 `as_of`（如 `2026-12-31`），可提前模擬季末或年底的續簽到期視窗。
- **與文件工具鏈配合**：可先由外部工具將 Word/PDF 合約轉為純文字，再交由 `labor_check` 執行條款與薪資核驗。

## FAQ

**為什麼試用期工資比例要用整數分計算？**  
使用整數分可避免浮點數精度誤差導致臨界值（如剛好 80%）誤報。

**`labor_batch` 的 90 天到期預警可以自訂基準日期嗎？**  
可以。傳入可選參數 `as_of`（`YYYY-MM-DD`）即可依指定日期計算 `CONTRACT_EXPIRING` 與 `CONTRACT_EXPIRED`。

**匯出檔名有什麼限制？**  
為防止路徑穿越，`labor_export` 僅接受符合 `[A-Za-z0-9._-]` 的檔名，並固定寫入 `$DSH_HOME/dsh-labor-contract/exports/`。

## 生態與互操作

- 所有工具統一使用 `labor_*` 命名空間，不與內建工具或其他外掛衝突；可與 `dsh-payroll-audit`、`dsh-attendance-check`、`dsh-legal-clause` 協同使用。
- 完整 PerryLink DSH 外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依序執行 `lint`、`typecheck`、`test`、`check:readmes` 與驗收門禁 `gate`。本專案採用 [Apache License 2.0](LICENSE) 開源，另見 `NOTICE` 與 `THIRD-PARTY-NOTICES`。社群外掛，與 DeepSeek 官方無關。
