import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { TVA_RATES, type Purchase, type TVARate } from "@/types/tax"
import { formatEur } from "@/lib/taxCalculator"
import { Plus, Trash2, ShoppingCart, Info } from "lucide-react"

interface PurchaseDeductionsProps {
  purchases: Purchase[]
  isTVAExempt: boolean
  onChange: (purchases: Purchase[]) => void
}

const TVA_LABELS: Record<TVARate, string> = {
  0: "0 % — Exonéré",
  5.5: "5.5 % — Réduit (alimentaire, livres…)",
  10: "10 % — Intermédiaire (restauration, travaux…)",
  20: "20 % — Taux normal",
}

export function PurchaseDeductions({ purchases, isTVAExempt, onChange }: PurchaseDeductionsProps) {
  const [newDescription, setNewDescription] = useState("")
  const [newAmountHT, setNewAmountHT] = useState("")
  const [newTVARate, setNewTVARate] = useState<TVARate>(20)

  const totalHT = purchases.reduce((s, p) => s + p.amountHT, 0)
  const totalTVA = purchases.reduce((s, p) => s + p.amountHT * (p.tvaRate / 100), 0)

  const addPurchase = () => {
    const amount = parseFloat(newAmountHT)
    if (!newDescription.trim() || isNaN(amount) || amount <= 0) return

    const purchase: Purchase = {
      id: crypto.randomUUID(),
      description: newDescription.trim(),
      amountHT: amount,
      tvaRate: newTVARate,
    }
    onChange([...purchases, purchase])
    setNewDescription("")
    setNewAmountHT("")
  }

  const removePurchase = (id: string) => {
    onChange(purchases.filter((p) => p.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-primary" />
          Achats professionnels & déduction TVA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {isTVAExempt && (
          <div className="flex gap-2 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3">
            <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Vous êtes en <strong>franchise de TVA</strong> — vous ne collectez pas de TVA et ne pouvez pas déduire la
              TVA sur vos achats. Les achats sont listés à titre indicatif.
            </p>
          </div>
        )}

        {/* Formulaire d'ajout */}
        <div className="space-y-3 rounded-lg border border-dashed border-border p-4">
          <Label className="text-sm font-medium">Ajouter un achat professionnel</Label>

          <div className="space-y-2">
            <Input
              placeholder="Description (ex : Matériel informatique)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addPurchase()}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Montant HT (€)</Label>
              <Input
                type="number"
                min={0}
                step={0.01}
                placeholder="0.00"
                value={newAmountHT}
                onChange={(e) => setNewAmountHT(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addPurchase()}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Taux TVA</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                value={newTVARate}
                onChange={(e) => setNewTVARate(parseFloat(e.target.value) as TVARate)}
              >
                {TVA_RATES.map((rate) => (
                  <option key={rate} value={rate}>
                    {rate} %
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button onClick={addPurchase} size="sm" className="w-full" disabled={!newDescription.trim() || !newAmountHT}>
            <Plus className="h-4 w-4 mr-1" />
            Ajouter
          </Button>
        </div>

        {/* Liste des achats */}
        {purchases.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              {purchases.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{p.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatEur(p.amountHT)} HT
                      {p.tvaRate > 0 && ` + ${formatEur(p.amountHT * (p.tvaRate / 100))} TVA`}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-xs">
                    {p.tvaRate} %
                  </Badge>
                  <button
                    type="button"
                    onClick={() => removePurchase(p.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <Separator />
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total HT</span>
                <span className="font-medium">{formatEur(totalHT)}</span>
              </div>
              {!isTVAExempt && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>TVA déductible</span>
                  <span className="font-medium">− {formatEur(totalTVA)}</span>
                </div>
              )}
            </div>
          </>
        )}

        {purchases.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-4">
            Aucun achat ajouté — ajoutez vos dépenses professionnelles ci-dessus.
          </p>
        )}

        {/* Légende TVA */}
        <div className="space-y-1 rounded-lg bg-muted/30 p-3">
          <p className="text-xs font-medium text-muted-foreground mb-2">Taux de TVA en France</p>
          {(Object.entries(TVA_LABELS) as [string, string][]).map(([rate, label]) => (
            <p key={rate} className="text-xs text-muted-foreground">
              {label}
            </p>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
