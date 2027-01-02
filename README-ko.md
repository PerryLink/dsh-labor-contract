# dsh-labor-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · 런타임 의존성 없음, 로컬 일반 텍스트/CSV 전용, 네트워크 호출 없음
<!-- /automd:compat -->

![dsh-labor-contract 도구 결과 카드 스크린샷](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## 개요

`dsh-labor-contract`는 DeepSeek Harness용 로컬 근로계약서 점검 플러그인입니다. 단일 일반 텍스트 근로계약서의 법정 필수 9개 조항, 수습기간 상한(0 / 1 / 2 / 6개월), 수습급여 비율(정수 센트 계산 ≥80%)을 오프라인으로 점검하고, 7열 직원 계약 CSV에서 만료 예정 및 수습 이상 항목을 일괄 감사한 뒤 SHA-256 다이제스트가 포함된 RFC 4180 CSV로 내보냅니다.

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. 최소 구성(`cordis.patch.yml`, 추가 설정 키 불필요):

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. 번들 샘플로 검증:

```sh
node samples/quickstart/run.mjs --check
```

제거 명령: `dsh plugin --profile web remove dsh-labor-contract`

**첫 실행 프롬프트 예시**: *"이 근로계약서 초안을 `labor_check`로 점검해 필수 9개 조항 누락, 수습기간 상한, 수습급여 80% 하한 준수 여부를 정리해 주세요."*

## 핵심 기능

- **필수 9개 조항 점검**: `labor_check`가 각 법정 조항을 `present`, `attention`, `missing`으로 분류하고 `disclaimer_zh`를 첨부합니다.
- **수습기간 상한 및 급여 하한 검증**: 계약 기간별 0 / 1 / 2 / 6개월 상한(경계일 포함)과 정수 센트 기반 ≥80% 수습급여 비율을 확인하며 경업금지 월 보상 및 2년 상한을 안내합니다.
- **직원 계약 대장 일괄 점검**: `labor_batch`가 7열 UTF-8 CSV를 `as_of`(기본 오늘) 기준으로 검사해 90일 이내 만료(`CONTRACT_EXPIRING`), 만료됨(`CONTRACT_EXPIRED`), 수습 이상을 표시합니다.
- **추적 가능한 CSV 내보내기**: `labor_export`가 `[A-Za-z0-9._-]` 파일명 규칙으로 `$DSH_HOME/dsh-labor-contract/exports/`에 RFC 4180 CSV를 저장하고 `sha256`을 반환합니다.

## 작동 방식

![dsh-labor-contract 워크플로 다이어그램](docs/assets/dsh-labor-contract-flow-v5-light.svg)

단일 계약서 텍스트는 `labor_check`가 결정론적 규칙으로 평가하고, 직원 CSV는 `labor_batch`가 날짜 및 급여 규칙과 대조합니다. 보관이 필요하면 `labor_export`가 제한된 출력 디렉터리에 저장하고 체크섬을 생성합니다.

![dsh-labor-contract quickstart 출력](docs/assets/quickstart.png)

## 명령, 도구 및 UI

슬래시 명령, 웹 라우트, 클라이언트 UI를 등록하지 않는 호스트 전용 도구 플러그인이며 3개 도구를 제공합니다:

| 도구 | 위험 수준 | 설명 |
|---|---|---|
| `labor_check` | R0 읽기 전용 | 일반 텍스트 계약서의 필수 9개 조항, 수습 상한, 수습급여 비율, 경업금지 힌트 점검 |
| `labor_batch` | R0 읽기 전용 | 7열 UTF-8 직원 계약 CSV의 만료 경고 및 수습 이상 일괄 점검 |
| `labor_export` | R1 로컬 쓰기 | 이슈 목록을 RFC 4180 CSV로 내보내고 경로와 `sha256` 반환 |

자세한 매개변수와 CSV 열 규격은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

Schemastery 설정 키가 필요 없으며 `DSH_HOME` 환경 변수로 기본 내보내기 상위 경로(`$DSH_HOME/dsh-labor-contract/exports/`)를 제어할 수 있습니다. 전체 안내는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한

- **오프라인 및 무의존성**: 외부 런타임 의존성, 네트워크 요청, 외부 LLM 호출이 없으며 `labor_export`만 `$DSH_HOME/dsh-labor-contract/exports/`에 파일을 기록합니다.
- **입력 형식 제한**: UTF-8 일반 텍스트와 7열 CSV만 지원하며 PDF, DOCX, 스캔 OCR 직접 파싱은 지원하지 않습니다.
- **법률 자문 경계**: 결정론적 규칙 기반 사전 점검 도구이며 공식 법률 자문을 대체하지 않습니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 호환) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 런타임 의존성 | 없음(제로 의존성) |
| 플랫폼 | DSH가 실행되는 모든 환경(Pure ESM) |

## 확장 및 고급 사용

- **기준일 지정 점검**: `labor_batch`에 `as_of`(예: `2026-12-31`)를 전달해 분기말·연말 갱신 대상을 미리 점검할 수 있습니다.
- **문서 파이프라인 연계**: 상위 단계에서 Word/PDF 계약서를 UTF-8 텍스트로 변환한 뒤 `labor_check`로 전달할 수 있습니다.

## FAQ

**수습급여 80% 검사를 정수 센트로 계산하는 이유는?**  
부동소수점 반올림 오차로 인한 경계값(정확히 80% 등) 오탐을 방지하기 위해서입니다.

**`labor_batch`의 90일 만료 경고 기준일을 바꿀 수 있나요?**  
네, 선택 매개변수 `as_of`(`YYYY-MM-DD`)를 전달하면 됩니다.

**`labor_export` 파일명 규칙은 무엇인가요?**  
경로 탐색 공격을 막기 위해 `[A-Za-z0-9._-]`만 허용되며 `$DSH_HOME/dsh-labor-contract/exports/`에만 저장됩니다.

## 생태계 및 상호 운용성

- 모든 도구는 `labor_*` 네임스페이스를 사용하며 `dsh-payroll-audit`, `dsh-attendance-check`, `dsh-legal-clause`와 함께 사용할 수 있습니다.
- 전체 PerryLink DSH 플러그인 카탈로그는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check`는 `lint`, `typecheck`, `test`, `check:readmes`, `gate`를 순서대로 실행합니다. [Apache License 2.0](LICENSE)으로 배포되며(`NOTICE`, `THIRD-PARTY-NOTICES` 참조) DeepSeek 공식 프로젝트가 아닌 커뮤니티 플러그인입니다.
