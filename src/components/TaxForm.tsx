import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ACTIVITY_CONFIGS } from "@/lib/taxCalculator"
import type { ActivityType, TaxInputs } from "@/types/tax"
import { Building2, Euro, Info } from "lucide-react"

interface TaxFormProps {
  inputs: TaxInputs
  onChange: (inputs: TaxInputs) => void
}

const ACTIVITY_OPTIONS: { value: ActivityType; label: string; badge: string }[] = [
  { value: "vente_marchandises", label: "Vente / Achat-revente", badge: "BIC" },
  { value: "services_artisanaux_bic", label: "Services artisanaux", badge: "BIC" },
  { value: "services_commerciaux_bic", label: "Services commerciaux", badge: "BIC" },
  { value: "liberale_bnc", label: "Profession libérale non réglementée", badge: "BNC" },
  { value: "liberale_cipav", label: "Profession libérale réglementée (CIPAV)", badge: "BNC" },
]

export function TaxForm({ inputs, onChange }: TaxFormProps) {
  const config = ACTIVITY_CONFIGS[inputs.activityType]

  const update = (patch: Partial<TaxInputs>) => onChange({ ...inputs, ...patch })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          Informations de votre activité
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Chiffre d'affaires */}
        <div className="space-y-2">
          <Label htmlFor="ca" className="text-sm font-medium">
            Chiffre d'affaires annuel (HT)
          </Label>
          <div className="relative">
            <Euro className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="ca"
              type="number"
              min={0}
              step={100}
              className="pl-9"
              placeholder="Ex : 40 000"
              value={inputs.chiffreAffaires || ""}
              onChange={(e) => update({ chiffreAffaires: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Plafond micro-entreprise : <strong>{config.plafondCA.toLocaleString("fr-FR")} €</strong>
          </p>
        </div>

        <Separator />

        {/* Type d'activité */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Type d'activité</Label>
          <div className="grid gap-2">
            {ACTIVITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update({ activityType: opt.value })}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors hover:bg-accent ${
                  inputs.activityType === opt.value
                    ? "border-primary bg-primary/5 font-medium"
                    : "border-border bg-background"
                }`}
              >
                <span>{opt.label}</span>
                <Badge variant={opt.badge === "BIC" ? "default" : "secondary"}>{opt.badge}</Badge>
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Options */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Options fiscales</Label>

          <label className="flex items-start gap-3 cursor-pointer rounded-lg border border-border p-3 hover:bg-accent transition-colors">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-primary"
              checked={inputs.hasVersementLiberatoire}
              onChange={(e) => update({ hasVersementLiberatoire: e.target.checked })}
            />
            <div>
              <p className="text-sm font-medium">Versement libératoire de l'IR</p>
              <p className="text-xs text-muted-foreground">
                Taux {(ACTIVITY_CONFIGS[inputs.activityType].versementLiberatoire * 100).toFixed(1)} % sur le CA — option
                si revenu fiscal N-2 ≤ 28 797 €/part
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer rounded-lg border border-border p-3 hover:bg-accent transition-colors">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-primary"
              checked={inputs.hasACRE}
              onChange={(e) => update({ hasACRE: e.target.checked })}
            />
            <div>
              <p className="text-sm font-medium">ACRE — Première année</p>
              <p className="text-xs text-muted-foreground">
                50 % de réduction sur les cotisations sociales pendant 12 mois (automatique jusqu'au 31/12/2025)
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer rounded-lg border border-border p-3 hover:bg-accent transition-colors">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-primary"
              checked={inputs.isFirstYear}
              onChange={(e) => update({ isFirstYear: e.target.checked })}
            />
            <div>
              <p className="text-sm font-medium">Année de création</p>
              <p className="text-xs text-muted-foreground">Exonération de CFE pour l'année de création</p>
            </div>
          </label>
        </div>

        {/* Info box */}
        <div className="flex gap-2 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-3">
          <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-700 dark:text-blue-300">
            Les taux affichés sont ceux en vigueur au <strong>1er janvier 2025</strong> (URSSAF, impots.gouv.fr).
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
