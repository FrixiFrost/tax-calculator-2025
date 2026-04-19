import { useState, useMemo } from "react"
import { TaxForm } from "@/components/TaxForm"
import { TaxResults } from "@/components/TaxResults"
import { PurchaseDeductions } from "@/components/PurchaseDeductions"
import { calculateTaxes } from "@/lib/taxCalculator"
import type { TaxInputs } from "@/types/tax"
import { Calculator } from "lucide-react"

const DEFAULT_INPUTS: TaxInputs = {
  chiffreAffaires: 0,
  activityType: "liberale_bnc",
  hasVersementLiberatoire: false,
  hasACRE: false,
  isFirstYear: false,
  purchases: [],
}

export default function App() {
  const [inputs, setInputs] = useState<TaxInputs>(DEFAULT_INPUTS)

  const results = useMemo(() => calculateTaxes(inputs), [inputs])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">Calculateur de taxes Auto-Entrepreneur</h1>
            <p className="text-xs text-muted-foreground">France — Taux 2025 (URSSAF & impots.gouv.fr)</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Colonne gauche */}
          <div className="space-y-6">
            <TaxForm inputs={inputs} onChange={setInputs} />
            <PurchaseDeductions
              purchases={inputs.purchases}
              isTVAExempt={results.isTVAExempt}
              onChange={(purchases) => setInputs((prev) => ({ ...prev, purchases }))}
            />
          </div>

          {/* Colonne droite */}
          <div>
            <TaxResults
              results={results}
              hasVersementLiberatoire={inputs.hasVersementLiberatoire}
              hasACRE={inputs.hasACRE}
            />
          </div>
        </div>

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          <p>
            Outil indicatif — pour confirmer votre situation, consultez un expert-comptable ou{" "}
            <a
              href="https://www.autoentrepreneur.urssaf.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              autoentrepreneur.urssaf.fr
            </a>
          </p>
        </footer>
      </main>
    </div>
  )
}
