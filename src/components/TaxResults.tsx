import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { TaxResults as TaxResultsType } from "@/types/tax"
import { formatEur, formatPercent } from "@/lib/taxCalculator"
import { AlertTriangle, CheckCircle, TrendingDown, Receipt, Building, Percent } from "lucide-react"

interface TaxResultsProps {
  results: TaxResultsType
  hasVersementLiberatoire: boolean
  hasACRE: boolean
}

interface ResultRowProps {
  label: string
  value: string
  sub?: string
  variant?: "default" | "positive" | "negative" | "warning" | "muted"
  bold?: boolean
}

function ResultRow({ label, value, sub, variant = "default", bold = false }: ResultRowProps) {
  const valueColors = {
    default: "text-foreground",
    positive: "text-green-600 dark:text-green-400",
    negative: "text-red-600 dark:text-red-400",
    warning: "text-amber-600 dark:text-amber-400",
    muted: "text-muted-foreground",
  }

  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <div>
        <span className={`text-sm ${bold ? "font-semibold" : ""}`}>{label}</span>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <span className={`text-sm font-medium whitespace-nowrap ${valueColors[variant]} ${bold ? "font-bold" : ""}`}>
        {value}
      </span>
    </div>
  )
}

export function TaxResults({ results, hasVersementLiberatoire, hasACRE }: TaxResultsProps) {
  if (results.chiffreAffaires <= 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <Receipt className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Saisissez votre chiffre d'affaires pour voir le calcul des taxes.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            Résultats fiscaux 2025
          </CardTitle>
          <Badge variant={results.isAbovePlafond ? "destructive" : "default"}>
            {results.isAbovePlafond ? "Hors plafond" : "Régime micro"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Alerte plafond CA */}
        {results.isAbovePlafond && (
          <div className="flex gap-2 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 p-3">
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
            <p className="text-xs text-red-700 dark:text-red-300">
              <strong>Dépassement du plafond micro-entreprise</strong> ({results.plafondCA.toLocaleString("fr-FR")} €).
              Si ce dépassement se produit deux années consécutives, vous basculez au régime réel.
            </p>
          </div>
        )}

        {/* Alerte TVA */}
        {results.tvaWarning && (
          <div className="flex gap-2 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700 dark:text-amber-300">{results.tvaWarning}</p>
          </div>
        )}

        {/* Résumé visuel */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">CA brut</p>
            <p className="text-sm font-bold">{formatEur(results.chiffreAffaires)}</p>
          </div>
          <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">Charges</p>
            <p className="text-sm font-bold text-red-600 dark:text-red-400">{formatEur(results.totalCharges)}</p>
          </div>
          <div className="rounded-lg bg-green-50 dark:bg-green-950 p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1">Revenu net</p>
            <p className="text-sm font-bold text-green-600 dark:text-green-400">{formatEur(results.revenueNet)}</p>
          </div>
        </div>

        {/* Barre de charge effective */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Taux de charges effectif</span>
            <span className="font-medium">{formatPercent(results.effectiveTaxRate)}</span>
          </div>
          <Progress value={results.effectiveTaxRate} className="h-2" />
        </div>

        <Separator />

        {/* Tabs détail */}
        <Tabs defaultValue="cotisations">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cotisations" className="text-xs">
              <TrendingDown className="h-3 w-3 mr-1" />
              Cotisations
            </TabsTrigger>
            <TabsTrigger value="impot" className="text-xs">
              <Percent className="h-3 w-3 mr-1" />
              Impôt
            </TabsTrigger>
            <TabsTrigger value="tva" className="text-xs">
              <Building className="h-3 w-3 mr-1" />
              TVA & CFE
            </TabsTrigger>
          </TabsList>

          {/* Onglet Cotisations sociales */}
          <TabsContent value="cotisations" className="mt-4 space-y-1">
            <ResultRow
              label="Chiffre d'affaires"
              value={formatEur(results.chiffreAffaires)}
              bold
            />
            <Separator className="my-1" />
            <ResultRow
              label="Cotisations sociales (taux plein)"
              sub="URSSAF — maladie, retraite, famille, CSG/CRDS, CFP"
              value={`− ${formatEur(results.cotisationsSociales)}`}
              variant="negative"
            />
            {hasACRE && (
              <ResultRow
                label="Réduction ACRE (50 %)"
                sub="Applicable 12 mois — automatique jusqu'au 31/12/2025"
                value={`+ ${formatEur(results.acreReduction)}`}
                variant="positive"
              />
            )}
            <ResultRow
              label="Cotisations effectives"
              value={`− ${formatEur(results.cotisationsSocialesEffective)}`}
              variant="negative"
              bold
            />
            {hasVersementLiberatoire && results.versementLiberatoire !== null && (
              <ResultRow
                label="Versement libératoire IR"
                sub="Impôt sur le revenu inclus dans les charges URSSAF"
                value={`− ${formatEur(results.versementLiberatoire)}`}
                variant="negative"
              />
            )}
            <Separator className="my-1" />
            <ResultRow
              label="Revenu net estimé"
              value={formatEur(results.revenueNet)}
              variant="positive"
              bold
            />
          </TabsContent>

          {/* Onglet Impôt sur le revenu */}
          <TabsContent value="impot" className="mt-4 space-y-1">
            {hasVersementLiberatoire ? (
              <>
                <div className="flex gap-2 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 p-3 mb-3">
                  <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-green-700 dark:text-green-300">
                    Vous avez opté pour le <strong>versement libératoire</strong> — l'IR est soldé via vos déclarations
                    URSSAF. Pas de déclaration séparée de revenus professionnels.
                  </p>
                </div>
                <ResultRow label="IR inclus dans les charges" value={formatEur(results.versementLiberatoire!)} />
              </>
            ) : (
              <>
                <p className="text-xs text-muted-foreground mb-3">
                  Sans versement libératoire, votre revenu professionnel est intégré dans votre déclaration annuelle de
                  revenus (barème progressif IR).
                </p>
                <ResultRow
                  label="Chiffre d'affaires"
                  value={formatEur(results.chiffreAffaires)}
                />
                <ResultRow
                  label={`Abattement forfaitaire`}
                  sub={`${(results.abattementAmount / results.chiffreAffaires * 100).toFixed(0)} % du CA (minimum 305 €)`}
                  value={`− ${formatEur(results.abattementAmount)}`}
                  variant="positive"
                />
                <Separator className="my-1" />
                <ResultRow
                  label="Revenu imposable à déclarer"
                  sub="À ajouter aux autres revenus du foyer fiscal"
                  value={formatEur(results.revenuImposable)}
                  bold
                  variant="warning"
                />
                <p className="text-xs text-muted-foreground mt-3 p-2 bg-muted/30 rounded">
                  Le montant d'IR dépend de l'ensemble de vos revenus, de votre situation familiale (parts) et du
                  barème progressif. Utilisez le simulateur sur <strong>impots.gouv.fr</strong>.
                </p>
              </>
            )}
          </TabsContent>

          {/* Onglet TVA & CFE */}
          <TabsContent value="tva" className="mt-4 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Statut TVA</span>
                <Badge variant={results.isTVAExempt ? "secondary" : "default"}>
                  {results.isTVAExempt ? "Franchise de TVA" : "Assujetti à la TVA"}
                </Badge>
              </div>
              <ResultRow
                label="Seuil franchise de base"
                value={`${results.seuilTVA.toLocaleString("fr-FR")} €`}
                variant="muted"
              />
              {results.isTVAExempt ? (
                <p className="text-xs text-muted-foreground">
                  Vous êtes sous le seuil de franchise — vous ne facturez pas de TVA et ne la déduisez pas.
                  Mention obligatoire sur vos factures : <em>« TVA non applicable, art. 293 B du CGI »</em>
                </p>
              ) : (
                <>
                  <ResultRow
                    label="TVA collectée (taux 20 %)"
                    sub="À reverser à l'administration"
                    value={formatEur(results.tvaCollectee)}
                    variant="negative"
                  />
                  <ResultRow
                    label="TVA déductible sur achats"
                    value={`− ${formatEur(results.tvaDeductible)}`}
                    variant="positive"
                  />
                  <Separator className="my-1" />
                  <ResultRow
                    label="TVA nette à reverser"
                    value={formatEur(results.tvaSolde)}
                    variant="negative"
                    bold
                  />
                </>
              )}
            </div>

            <Separator />

            <div className="space-y-2">
              <span className="text-sm font-medium">CFE — Cotisation Foncière des Entreprises</span>
              <div className="flex gap-2 rounded-lg bg-muted/50 p-3">
                <CheckCircle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-muted-foreground">{results.cfeNote}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
