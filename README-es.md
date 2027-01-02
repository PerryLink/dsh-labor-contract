# dsh-labor-contract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con el modo PTC predeterminado `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Sin dependencias en tiempo de ejecución, solo texto plano/CSV local, sin red
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,870** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-labor-contract); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

![dsh-labor-contract tool result card screenshot](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## Descripción general

`dsh-labor-contract` es un complemento local de revisión de contratos laborales para DeepSeek Harness. Comprueba contratos laborales individuales en texto plano respecto a 9 cláusulas obligatorias, topes legales del período de prueba (0 / 1 / 2 / 6 meses) y proporción salarial durante el período de prueba (≥80 % calculada en centavos enteros), audita por lotes archivos CSV de contratos de empleados de 7 columnas para detectar vencimientos e incidencias de prueba, y exporta una lista de incidencias CSV RFC 4180 con resumen SHA-256.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. Configuración mínima (`cordis.patch.yml`, no se requieren claves a nivel de complemento):

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. Verifica con la muestra incluida:

```sh
node samples/quickstart/run.mjs --check
```

Desinstala con `dsh plugin --profile web remove dsh-labor-contract`.

## Capacidades principales

- **Comprobación de 9 cláusulas obligatorias**: `labor_check` clasifica cada cláusula legal como `present`, `attention` o `missing` y adjunta `disclaimer_zh`.
- **Validación de tope de prueba y proporción salarial**: Aplica topes de prueba de 0 / 1 / 2 / 6 meses (incluyendo fechas finales), verifica el salario de prueba ≥80 % en centavos enteros y señala notas sobre compensación mensual de no competencia y el límite de 2 años.
- **Auditoría por lotes del registro de contratos**: `labor_batch` inspecciona archivos CSV UTF-8 de 7 columnas frente a `as_of` (por defecto hoy) para marcar `CONTRACT_EXPIRING` (dentro de 90 días), `CONTRACT_EXPIRED` y anomalías del período de prueba.
- **Exportación CSV auditable**: `labor_export` escribe archivos CSV RFC 4180 bajo `$DSH_HOME/dsh-labor-contract/exports/` con validación estricta de nombre `[A-Za-z0-9._-]` y devuelve `sha256`.

## Cómo funciona

![dsh-labor-contract workflow diagram](docs/assets/dsh-labor-contract-flow-v5-light.svg)

`labor_check` evalúa contratos individuales en texto plano de manera determinista; `labor_batch` recorre filas CSV de empleados para detectar ventanas de vencimiento y reglas de prueba; `labor_export` persiste los hallazgos de revisión en el directorio de exportación delimitado con una suma de comprobación SHA-256.

![dsh-labor-contract quickstart terminal output](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

Es un complemento de herramientas exclusivamente en el host, sin comandos slash, rutas web ni ranuras de interfaz de cliente. Registra 3 herramientas:

| Herramienta | Nivel de riesgo | Descripción |
|---|---|---|
| `labor_check` | R0 solo lectura | Comprueba 9 cláusulas obligatorias, tope de prueba, proporción salarial de prueba y avisos de no competencia en texto plano |
| `labor_batch` | R0 solo lectura | Revisa por lotes un CSV UTF-8 de empleados de 7 columnas para ventanas de vencimiento y anomalías de prueba |
| `labor_export` | R1 escritura local | Exporta filas de incidencias a CSV RFC 4180 bajo `$DSH_HOME/dsh-labor-contract/exports/` con `sha256` |

Consulta [docs/configuration.md](docs/configuration.md) para ver todos los parámetros y detalles de columnas CSV.

## Configuración

No se requieren claves de configuración de Schemastery. Define `DSH_HOME` para controlar el directorio padre de `$DSH_HOME/dsh-labor-contract/exports/`. Consulta [docs/configuration.md](docs/configuration.md) para la referencia completa.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y cero dependencias**: Cero dependencias en tiempo de ejecución, sin llamadas de red ni LLM; las entradas son de solo lectura en memoria y solo `labor_export` escribe dentro de `$DSH_HOME/dsh-labor-contract/exports/`.
- **Solo texto plano / CSV**: No analiza directamente archivos PDF, DOCX ni escaneos OCR.
- **Límite orientativo**: Solo cribado determinista por reglas; la salida apoya la revisión de RR. HH./legal y no constituye asesoramiento jurídico formal.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Dependencias en ejecución | Ninguna (cero dependencias en ejecución) |
| Plataforma | Cualquier entorno que ejecute DSH (ESM puro) |

## Extensiones y uso avanzado

- **Comprobaciones por lotes en una fecha concreta**: Pasa `as_of` (por ejemplo, `2026-12-31`) a `labor_batch` para previsualizar las ventanas de renovación de fin de trimestre o fin de año.
- **Composición de tuberías documentales**: Convierte contratos Word o PDF a texto plano UTF-8 antes de pasarlos a `labor_check`.

## Preguntas frecuentes

**¿Por qué se calcula la comprobación del 80 % del salario de prueba en centavos enteros?**  
La aritmética en centavos enteros evita errores de redondeo de punto flotante en los valores límite exactos del 80 %.

**¿Puedo personalizar la fecha de referencia para la ventana de vencimiento de 90 días?**  
Sí. Pasa el argumento opcional `as_of` (`YYYY-MM-DD`) a `labor_batch`.

**¿Qué reglas de nombre de archivo se aplican a `labor_export`?**  
Para evitar el recorrido de rutas, los nombres de archivo deben coincidir con `[A-Za-z0-9._-]` y siempre se escriben dentro de `$DSH_HOME/dsh-labor-contract/exports/`.

## Ecosistema e interoperabilidad

- Todas las herramientas usan el espacio de nombres `labor_*` sin conflictos con el host. Se combina bien con [dsh-payroll-audit](https://github.com/PerryLink/dsh-payroll-audit), [dsh-attendance-check](https://github.com/PerryLink/dsh-attendance-check) y [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause).
- Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de 99 complementos de PerryLink DSH.

## Desarrollo y licencia

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` ejecuta `lint`, `typecheck`, `test` y `gate`. Licenciado bajo [Apache License 2.0](LICENSE) (consulta también `NOTICE` y `THIRD-PARTY-NOTICES`). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
