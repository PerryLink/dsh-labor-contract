# dsh-labor-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Zéro dépendance d'exécution, texte brut/CSV local uniquement, aucun appel réseau
<!-- /automd:compat -->

![Capture d'écran de la carte d'outil dsh-labor-contract](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## Présentation

`dsh-labor-contract` est un plugin local de vérification de contrats de travail pour DeepSeek Harness. Il vérifie hors ligne un contrat en texte brut sur 9 clauses légales obligatoires, les plafonds de période d'essai (0 / 1 / 2 / 6 mois) et le plancher salarial d'essai (≥80 % calculé en centimes entiers), audite par lots des fichiers CSV de contrats sur 7 colonnes et exporte une liste d'anomalies CSV RFC 4180 accompagnée d'une empreinte SHA-256.

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. Configuration minimale (`cordis.patch.yml`, aucune clé de configuration requise) :

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. Vérifier avec l'exemple fourni :

```sh
node samples/quickstart/run.mjs --check
```

Désinstallation : `dsh plugin --profile web remove dsh-labor-contract`.

**Premier prompt suggéré :** *« Vérifie ce projet de contrat de travail avec `labor_check` : 9 clauses obligatoires, plafond de période d'essai et plancher de salaire d'essai à 80 %. »*

## Fonctionnalités clés

- **Contrôle des 9 clauses obligatoires** : `labor_check` classe chaque clause en `present`, `attention` ou `missing` et joint `disclaimer_zh`.
- **Plafond d'essai et plancher salarial** : vérifie les plafonds légaux de 0 / 1 / 2 / 6 mois (bornes incluses), calcule le seuil ≥80 % en centimes entiers et signale la compensation mensuelle et le plafond de 2 ans pour la non-concurrence.
- **Audit par lots du registre** : `labor_batch` analyse un CSV UTF-8 à 7 colonnes par rapport à `as_of` (aujourd'hui par défaut) et détecte `CONTRACT_EXPIRING` (sous 90 jours), `CONTRACT_EXPIRED` et les anomalies d'essai.
- **Export CSV traçable** : `labor_export` écrit un CSV RFC 4180 dans `$DSH_HOME/dsh-labor-contract/exports/` avec noms de fichiers strictement limités à `[A-Za-z0-9._-]` et renvoie `sha256`.

## Fonctionnement

![Diagramme de flux dsh-labor-contract](docs/assets/dsh-labor-contract-flow-v5-light.svg)

`labor_check` évalue un contrat texte de manière déterministe ; `labor_batch` vérifie les dates et salaires d'un registre CSV ; `labor_export` enregistre les anomalies dans le répertoire d'export dédié avec une somme de contrôle SHA-256.

![Sortie terminal quickstart dsh-labor-contract](docs/assets/quickstart.png)

## Commandes, outils et interface

Plugin hôte pur sans commande slash, route web ni panneau UI client. Il enregistre 3 outils :

| Outil | Niveau de risque | Description |
|---|---|---|
| `labor_check` | R0 lecture seule | Vérifie les 9 clauses obligatoires, le plafond d'essai, le ratio salarial et la non-concurrence |
| `labor_batch` | R0 lecture seule | Audite par lots un CSV UTF-8 de 7 colonnes pour échéances et anomalies d'essai |
| `labor_export` | R1 écriture locale | Exporte la liste d'anomalies en CSV RFC 4180 dans `$DSH_HOME/dsh-labor-contract/exports/` avec `sha256` |

Voir [docs/configuration.md](docs/configuration.md) pour le détail des paramètres et colonnes CSV.

## Configuration

Aucune clé Schemastery n'est requise. La variable d'environnement `DSH_HOME` contrôle le répertoire parent d'export (`$DSH_HOME/dsh-labor-contract/exports/`). Référence complète dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et zéro dépendance** : aucune dépendance d'exécution, aucun appel réseau ni LLM ; seule `labor_export` écrit dans `$DSH_HOME/dsh-labor-contract/exports/`.
- **Texte brut / CSV uniquement** : ne lit pas directement les PDF, DOCX ou scans OCR.
- **Cadre juridique** : pré-contrôle déterministe d'aide à la revue RH/juridique ; ne constitue pas un avis juridique officiel.

## Compatibilité

| Dimension | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Dépendances d'exécution | Aucune (zéro dépendance) |
| Plateforme | Tout environnement exécutant DSH (Pure ESM) |

## Extensions et usage avancé

- **Audit à date donnée** : passez `as_of` (ex. `2026-12-31`) à `labor_batch` pour anticiper les fenêtres de renouvellement de fin de trimestre ou d'année.
- **Chaînage documentaire** : convertissez vos contrats Word/PDF en texte UTF-8 en amont avant de les transmettre à `labor_check`.

## FAQ

**Pourquoi calculer le ratio salarial de 80 % en centimes entiers ?**  
Pour éviter les erreurs d'arrondi en virgule flottante sur les valeurs limites (exactement 80 %).

**Puis-je personnaliser la date de référence pour l'alerte à 90 jours ?**  
Oui, en passant le paramètre optionnel `as_of` (`YYYY-MM-DD`) à `labor_batch`.

**Quelles règles s'appliquent au nom de fichier dans `labor_export` ?**  
Pour prévenir toute traversée de répertoire, le nom doit correspondre à `[A-Za-z0-9._-]` et est toujours écrit dans `$DSH_HOME/dsh-labor-contract/exports/`.

## Écosystème et interopérabilité

- Tous les outils utilisent l'espace de noms `labor_*` et se combinent avec `dsh-payroll-audit`, `dsh-attendance-check` et `dsh-legal-clause`.
- Catalogue complet des plugins PerryLink DSH : [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` exécute `lint`, `typecheck`, `test`, `check:readmes` et `gate`. Publié sous licence [Apache License 2.0](LICENSE) (voir aussi `NOTICE` et `THIRD-PARTY-NOTICES`). Plugin communautaire non affilié à DeepSeek.
