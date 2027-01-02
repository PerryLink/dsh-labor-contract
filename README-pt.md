# dsh-labor-contract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com o modo PTC padrão `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Zero dependências de runtime, apenas texto simples/CSV local, sem rede
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,870** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-labor-contract); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

![dsh-labor-contract tool result card screenshot](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## Visão geral

`dsh-labor-contract` é um plugin local de revisão de contratos de trabalho para DeepSeek Harness. Ele verifica contratos individuais em texto simples quanto a 9 cláusulas obrigatórias, limites legais de período de experiência (0 / 1 / 2 / 6 meses) e proporção salarial na experiência (≥80% calculada em centavos inteiros), audita em lote CSVs de contratos de funcionários com 7 colunas para vencimentos e problemas de experiência, e exporta uma lista de ocorrências CSV RFC 4180 com resumo SHA-256.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. Configuração mínima (`cordis.patch.yml`, nenhuma chave em nível de plugin necessária):

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. Verifique com a amostra incluída:

```sh
node samples/quickstart/run.mjs --check
```

Desinstale com `dsh plugin --profile web remove dsh-labor-contract`.

## Recursos principais

- **Verificação de 9 cláusulas obrigatórias**: `labor_check` classifica cada cláusula legal como `present`, `attention` ou `missing` e anexa `disclaimer_zh`.
- **Validação de limite de experiência e proporção salarial**: Aplica limites de experiência de 0 / 1 / 2 / 6 meses (incluindo datas finais), verifica salário na experiência ≥80% em centavos inteiros e sinaliza notas sobre compensação mensal de não concorrência e limite de 2 anos.
- **Auditoria em lote do registro de contratos**: `labor_batch` inspeciona CSVs UTF-8 de 7 colunas em relação a `as_of` (padrão hoje) para sinalizar `CONTRACT_EXPIRING` (dentro de 90 dias), `CONTRACT_EXPIRED` e anomalias de experiência.
- **Exportação CSV auditável**: `labor_export` grava arquivos CSV RFC 4180 em `$DSH_HOME/dsh-labor-contract/exports/` com validação estrita de nome `[A-Za-z0-9._-]` e retorna `sha256`.

## Como funciona

![dsh-labor-contract workflow diagram](docs/assets/dsh-labor-contract-flow-v5-light.svg)

`labor_check` avalia contratos individuais em texto simples de forma determinística; `labor_batch` percorre linhas CSV de funcionários para janelas de vencimento e regras de experiência; `labor_export` persiste os achados da revisão no diretório de exportação delimitado com checksum SHA-256.

![dsh-labor-contract quickstart terminal output](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

Este é um plugin de ferramentas exclusivo do host, sem comandos slash, rotas web ou slots de UI do cliente. Ele registra 3 ferramentas:

| Ferramenta | Nível de risco | Descrição |
|---|---|---|
| `labor_check` | R0 somente leitura | Verifica 9 cláusulas obrigatórias, limite de experiência, proporção salarial na experiência e alertas de não concorrência em texto simples |
| `labor_batch` | R0 somente leitura | Verifica em lote um CSV UTF-8 de funcionários de 7 colunas quanto a janelas de vencimento e anomalias de experiência |
| `labor_export` | R1 escrita local | Exporta linhas de ocorrências para CSV RFC 4180 em `$DSH_HOME/dsh-labor-contract/exports/` com `sha256` |

Veja [docs/configuration.md](docs/configuration.md) para detalhes completos de parâmetros e colunas CSV.

## Configuração

Nenhuma chave de configuração Schemastery é necessária. Defina `DSH_HOME` para controlar o diretório pai de `$DSH_HOME/dsh-labor-contract/exports/`. Veja [docs/configuration.md](docs/configuration.md) para a referência completa.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e zero dependências**: Zero dependências de execução, sem chamadas de rede ou LLM; as entradas são somente leitura em memória e apenas `labor_export` grava dentro de `$DSH_HOME/dsh-labor-contract/exports/`.
- **Apenas texto simples / CSV**: Não analisa diretamente PDF, DOCX ou digitalizações OCR.
- **Limite consultivo**: Apenas triagem determinística por regras; a saída apoia a revisão de RH/jurídico e não constitui aconselhamento jurídico formal.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Dependências de execução | Nenhuma (zero dependências de execução) |
| Plataforma | Qualquer ambiente executando DSH (ESM puro) |

## Extensões e uso avançado

- **Verificações em lote por data de corte**: Passe `as_of` (por exemplo, `2026-12-31`) para `labor_batch` para pré-visualizar janelas de renovação de fim de trimestre ou fim de ano.
- **Composição de pipeline documental**: Converta contratos Word ou PDF em texto simples UTF-8 antes de enviá-los ao `labor_check`.

## Perguntas frequentes

**Por que a verificação de 80% do salário de experiência é calculada em centavos inteiros?**  
A aritmética em centavos inteiros evita desvios de arredondamento de ponto flutuante nos limites exatos de 80%.

**Posso personalizar a data de referência para a janela de vencimento de 90 dias?**  
Sim. Passe o argumento opcional `as_of` (`YYYY-MM-DD`) para `labor_batch`.

**Quais regras de nome de arquivo se aplicam ao `labor_export`?**  
Para evitar path traversal, os nomes de arquivo devem corresponder a `[A-Za-z0-9._-]` e são sempre gravados dentro de `$DSH_HOME/dsh-labor-contract/exports/`.

## Ecossistema e interoperabilidade

- Todas as ferramentas usam o namespace `labor_*` sem conflitos de superfície no host. Combina bem com [dsh-payroll-audit](https://github.com/PerryLink/dsh-payroll-audit), [dsh-attendance-check](https://github.com/PerryLink/dsh-attendance-check) e [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause).
- Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins PerryLink DSH.

## Desenvolvimento e licença

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` executa `lint`, `typecheck`, `test` e `gate`. Licenciado sob [Apache License 2.0](LICENSE) (veja também `NOTICE` e `THIRD-PARTY-NOTICES`). Plugin comunitário, não afiliado à DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
