# dsh-labor-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · ランタイム依存なし・ローカルプレーンテキスト/CSV 専用・通信なし
<!-- /automd:compat -->

![dsh-labor-contract ツール結果カードスクリーンショット](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## 概要

`dsh-labor-contract` は DeepSeek Harness 向けのローカル労働契約チェックプラグインです。単一のプレーンテキスト労働契約書について法定必須 9 条項、試用期間上限（0 / 1 / 2 / 6 か月）、試用期間給与比率（整数セント計算で 80% 以上）をオフライン検証し、7 列の従業員契約 CSV から満了予定や試用期間異常を一括抽出して SHA-256 ダイジェスト付き RFC 4180 CSV として出力します。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. 最小構成（`cordis.patch.yml`、追加設定キー不要）：

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. 同梱サンプルで動作確認します：

```sh
node samples/quickstart/run.mjs --check
```

アンインストール：`dsh plugin --profile web remove dsh-labor-contract`

**初回プロンプト例**：「`labor_check` でこの労働契約書ドラフトを検査し、必須 9 条項の不足、試用期間上限、試用期間給与 80% 基準を満たしているか一覧にしてください。」

## 主な機能

- **法定必須 9 条項チェック**：`labor_check` が各必須条項を `present` / `attention` / `missing` に分類し、`disclaimer_zh` を付与します。
- **試用期間上限と給与下限の検証**：契約期間に応じた 0 / 1 / 2 / 6 か月上限（境界日含む）と、整数セント計算による試用期間給与 ≥80% を検証し、競業避止義務の月額補償および 2 年上限も注記します。
- **従業員台帳の一括点検**：`labor_batch` が 7 列 UTF-8 CSV を `as_of`（既定は当日）基準で走査し、90 日以内満了（`CONTRACT_EXPIRING`）、期限切れ（`CONTRACT_EXPIRED`）、試用期間異常を検出します。
- **追跡可能な CSV 出力**：`labor_export` が `[A-Za-z0-9._-]` に限定したファイル名で `$DSH_HOME/dsh-labor-contract/exports/` に RFC 4180 CSV を書き出し、`sha256` を返します。

## 動作の仕組み

![dsh-labor-contract ワークフロー図](docs/assets/dsh-labor-contract-flow-v5-light.svg)

単一契約書テキストは `labor_check` が決定論的ルールで解析し、従業員台帳 CSV は `labor_batch` が日付と給与ルールを突合します。証跡の保存が必要な場合は `labor_export` が限定出力ディレクトリへ書き出してハッシュを生成します。

![dsh-labor-contract quickstart 出力](docs/assets/quickstart.png)

## コマンド・ツール・UI

スラッシュコマンド、Web ルート、クライアント UI を登録しないホスト専用ツールプラグインで、3 つのツールを提供します：

| ツール | リスクレベル | 説明 |
|---|---|---|
| `labor_check` | R0 読み取り専用 | プレーンテキスト契約書の必須 9 条項・試用期間上限・試用期間給与比率・競業避止注記を検査 |
| `labor_batch` | R0 読み取り専用 | 7 列 UTF-8 従業員契約 CSV の満了警告と試用期間異常を一括検査 |
| `labor_export` | R1 ローカル書き込み | 問題一覧を RFC 4180 CSV として出力しパスと `sha256` を返却 |

詳細な引数と CSV 列仕様は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery 設定キーは不要です。既定の出力親ディレクトリ（`$DSH_HOME/dsh-labor-contract/exports/`）は環境変数 `DSH_HOME` で制御できます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・依存ゼロ**：外部ランタイム依存・ネットワーク通信・外部 LLM 呼び出しなし。入力はメモリ上で読み取り専用解析し、`labor_export` のみ `$DSH_HOME/dsh-labor-contract/exports/` に書き込みます。
- **入力形式の制限**：UTF-8 プレーンテキストと 7 列 CSV のみ対応し、PDF / DOCX / スキャン OCR の直接解析には非対応です。
- **法的助言の境界**：決定論的ルールによる一次スクリーニング支援であり、正式な法的助言ではありません。重要条項は法務専門家が確認してください。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| ランタイム依存 | なし（ゼロ依存） |
| プラットフォーム | DSH が動作するすべての環境（Pure ESM） |

## 拡張と応用

- **基準日指定のシミュレーション**：`labor_batch` に `as_of`（例：`2026-12-31`）を渡すことで四半期末・年度末の更新対象を事前確認できます。
- **文書パイプライン連携**：上流で Word/PDF 契約書を UTF-8 テキストに変換してから `labor_check` に渡せます。

## FAQ

**試用期間給与 80% 判定を整数セントで行う理由は？**  
浮動小数点誤差による境界値（ちょうど 80% など）の誤判定を防ぐためです。

**`labor_batch` の 90 日満了警告の基準日は変更できますか？**  
はい。任意引数 `as_of`（`YYYY-MM-DD`）を指定できます。

**`labor_export` のファイル名に制限はありますか？**  
パストラバーサル防止のため `[A-Za-z0-9._-]` のみ許可され、出力先は `$DSH_HOME/dsh-labor-contract/exports/` に固定されます。

## エコシステムと相互運用

- すべてのツールは `labor_*` 名前空間を使用し、`dsh-payroll-audit`、`dsh-attendance-check`、`dsh-legal-clause` と連携可能です。
- PerryLink DSH プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` は `lint`、`typecheck`、`test`、`check:readmes`、`gate` を実行します。[Apache License 2.0](LICENSE) で公開されています（`NOTICE`・`THIRD-PARTY-NOTICES` も参照）。コミュニティ製プラグインであり DeepSeek 公式とは無関係です。
