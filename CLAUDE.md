# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Démarrer le serveur de développement (http://localhost:5173)
npm run build      # Vérification TypeScript + build production (dist/)
npm run lint       # ESLint sur tout le projet
npm run preview    # Prévisualiser le build de production
```

Pas de tests configurés pour l'instant. Le build (`tsc -b && vite build`) est le moyen principal de valider le code.

## Stack

- **Vite 8 + React 19 + TypeScript 6** — `"moduleResolution": "bundler"`, `"erasableSyntaxOnly": true`
- **Tailwind CSS v4** via `@tailwindcss/vite` (pas de `tailwind.config.js` — configuration CSS uniquement dans `src/index.css`)
- **shadcn/ui** avec variables CSS HSL dans `src/index.css`. Les composants sont dans `src/components/ui/` et importés via l'alias `@/`. Pour en ajouter : `npx shadcn@latest add <composant>` (les fichiers arrivent dans `@/components/ui/` — bien vérifier qu'ils atterrissent dans `src/components/ui/`, sinon les déplacer manuellement, problème connu sur Windows)
- **Alias `@/`** → `src/` — configuré dans `vite.config.ts` et `tsconfig.app.json` (avec `"ignoreDeprecations": "6.0"` requis pour TypeScript 6)

## Architecture

Flux de données unidirectionnel : `App` détient tout le state (`TaxInputs`), le passe aux composants enfants via props, et recalcule `TaxResults` via `useMemo` à chaque changement.

```
App.tsx
  ├── TaxForm.tsx          ← inputs : CA, type d'activité, options (ACRE, VL, 1ère année)
  ├── PurchaseDeductions.tsx ← liste d'achats pro avec taux TVA
  └── TaxResults.tsx       ← affichage en 3 onglets : cotisations / impôt / TVA & CFE
```

Toute la logique fiscale est isolée dans `src/lib/taxCalculator.ts` — aucun calcul dans les composants. Les types sont dans `src/types/tax.ts`.

## Taux fiscaux auto-entrepreneur France 2025

Source : URSSAF, impots.gouv.fr, service-public.fr

### Cotisations sociales (appliquées sur le CA brut HT)

| Activité | Cotis. sociales | CFP | VL (IR optionnel) | Abattement IR |
|---|---|---|---|---|
| Vente marchandises / achat-revente (BIC) | 12.3 % | 0.1 % | 1.0 % | 71 % |
| Services artisanaux (BIC) | 21.2 % | 0.3 % | 1.7 % | 50 % |
| Services commerciaux (BIC) | 24.6 % | 0.3 % | 1.7 % | 50 % |
| Profession libérale non réglementée (BNC) | 24.6 % | 0.2 % | 2.2 % | 34 % |
| Profession libérale réglementée CIPAV (BNC) | 23.2 % | 0.2 % | 2.2 % | 34 % |

> Les taux BNC (hors CIPAV) augmentent progressivement : 23.1 % (2e sem. 2024) → 24.6 % (2025) → 25.6 % (2026).

### ACRE — Première année

Réduction de **50 %** sur les cotisations sociales pendant 12 mois. Automatique jusqu'au 31/12/2025 (pas de démarche). À partir du 01/01/2026 : demande obligatoire. À partir du 01/07/2026 : réduction ramenée à 25 %.

### Versement libératoire de l'IR (optionnel)

Condition d'éligibilité : revenu fiscal de référence N-2 ≤ **28 797 €/part** (2025). Taux appliqué directement sur le CA, soldant l'IR. Option à exercer à la création ou avant le 30 septembre pour l'année suivante.

### TVA — Franchise en base

| Activité | Seuil de base | Seuil majoré |
|---|---|---|
| Commerce / vente | 85 000 € | 93 500 € |
| Services / libéral | 37 500 € | 41 250 € |

- Dépassement du seuil majoré en cours d'année → TVA due **immédiatement**.
- Dépassement du seuil de base seulement → TVA applicable au **1er janvier N+1**.
- Sous le seuil : mention obligatoire sur factures « TVA non applicable, art. 293 B du CGI ».
- La réforme 2025 proposant un seuil unique à 25 000 € a été **abandonnée**.

### Plafonds CA micro-entreprise

| Activité | 2025 | 2026 |
|---|---|---|
| Vente / commerce | 188 700 € | 203 100 € |
| Services / libéral | 77 700 € | 83 600 € |

Dépassement 2 années consécutives → sortie du régime micro, passage au régime réel.

### CFE

- Année de création : **exonéré**.
- CA N-2 ≤ 5 000 € : **exonéré**.
- Sinon : montant fixé par la commune (formulaire 1447-C-SD à déposer avant le 31/12 de l'année de création).

### Abattement forfaitaire (micro-fiscal, sans VL)

Minimum d'abattement : **305 €** quelle que soit l'activité. Le revenu imposable est `max(CA × (1 - taux), 305)`.
