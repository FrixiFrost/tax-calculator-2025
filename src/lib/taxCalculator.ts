import type { ActivityConfig, ActivityType, TaxInputs, TaxResults } from "@/types/tax"

export const ACTIVITY_CONFIGS: Record<ActivityType, ActivityConfig> = {
  vente_marchandises: {
    label: "Vente de marchandises / Achat-revente (BIC)",
    cotisationsSociales: 0.123,
    versementLiberatoire: 0.01,
    abattement: 0.71,
    plafondCA: 188_700,
    seuilTVA: 85_000,
    seuilTVAMajore: 93_500,
    cfpRate: 0.001,
  },
  services_artisanaux_bic: {
    label: "Prestations de services artisanales (BIC)",
    cotisationsSociales: 0.212,
    versementLiberatoire: 0.017,
    abattement: 0.5,
    plafondCA: 77_700,
    seuilTVA: 37_500,
    seuilTVAMajore: 41_250,
    cfpRate: 0.003,
  },
  services_commerciaux_bic: {
    label: "Prestations de services commerciales (BIC)",
    cotisationsSociales: 0.246,
    versementLiberatoire: 0.017,
    abattement: 0.5,
    plafondCA: 77_700,
    seuilTVA: 37_500,
    seuilTVAMajore: 41_250,
    cfpRate: 0.003,
  },
  liberale_bnc: {
    label: "Profession libérale non réglementée (BNC)",
    cotisationsSociales: 0.246,
    versementLiberatoire: 0.022,
    abattement: 0.34,
    plafondCA: 77_700,
    seuilTVA: 37_500,
    seuilTVAMajore: 41_250,
    cfpRate: 0.002,
  },
  liberale_cipav: {
    label: "Profession libérale réglementée — CIPAV (BNC)",
    cotisationsSociales: 0.232,
    versementLiberatoire: 0.022,
    abattement: 0.34,
    plafondCA: 77_700,
    seuilTVA: 37_500,
    seuilTVAMajore: 41_250,
    cfpRate: 0.002,
  },
}

const ACRE_REDUCTION = 0.5

export function calculateTaxes(inputs: TaxInputs): TaxResults {
  const { chiffreAffaires, activityType, hasVersementLiberatoire, hasACRE, purchases, isFirstYear } = inputs
  const config = ACTIVITY_CONFIGS[activityType]
  const ca = chiffreAffaires

  // --- Cotisations sociales ---
  const baseCotisationsRate = config.cotisationsSociales + config.cfpRate
  const effectiveCotisationsRate = hasACRE ? baseCotisationsRate * (1 - ACRE_REDUCTION) : baseCotisationsRate
  const cotisationsSociales = ca * baseCotisationsRate
  const cotisationsSocialesEffective = ca * effectiveCotisationsRate
  const acreReduction = cotisationsSociales - cotisationsSocialesEffective

  // --- Versement libératoire ---
  const versementLiberatoire = hasVersementLiberatoire ? ca * config.versementLiberatoire : null

  // --- Abattement & revenu imposable ---
  const abattementAmount = ca * config.abattement
  const revenuImposable = Math.max(ca - abattementAmount, 305)

  // --- TVA ---
  const isTVAExempt = ca <= config.seuilTVA
  const isAboveSeuilMajore = ca > config.seuilTVAMajore
  const isAboveSeuilTVA = ca > config.seuilTVA

  const tvaDeductible = purchases.reduce((sum, p) => {
    if (isTVAExempt) return sum
    return sum + p.amountHT * (p.tvaRate / 100)
  }, 0)

  const tvaCollectee = isTVAExempt ? 0 : ca * 0.2
  const tvaSolde = isTVAExempt ? 0 : tvaCollectee - tvaDeductible

  let tvaWarning: string | null = null
  if (isAboveSeuilMajore) {
    tvaWarning = `Vous avez dépassé le seuil majoré (${config.seuilTVAMajore.toLocaleString("fr-FR")} €). La TVA est due à compter du jour du dépassement.`
  } else if (isAboveSeuilTVA) {
    tvaWarning = `Vous avez dépassé le seuil de base (${config.seuilTVA.toLocaleString("fr-FR")} €). La TVA sera applicable au 1er janvier de l'année suivante si le dépassement se confirme.`
  }

  // --- Totaux ---
  const totalCharges = cotisationsSocialesEffective + (versementLiberatoire ?? 0)
  const revenueNet = ca - totalCharges
  const effectiveTaxRate = ca > 0 ? (totalCharges / ca) * 100 : 0

  // --- CFE ---
  const cfeNote = isFirstYear
    ? "Exonéré de CFE pour l'année de création."
    : ca <= 5_000
      ? "Exonéré de CFE (CA ≤ 5 000 €)."
      : "CFE due — montant fixé par votre commune (basé sur la valeur locative des locaux)."

  return {
    chiffreAffaires: ca,
    cotisationsSociales,
    cotisationsSocialesEffective,
    versementLiberatoire,
    abattementAmount,
    revenuImposable,
    totalCharges,
    revenueNet,
    tvaCollectee,
    tvaDeductible,
    tvaSolde,
    isTVAExempt,
    tvaWarning,
    cfeNote,
    acreReduction,
    plafondCA: config.plafondCA,
    seuilTVA: config.seuilTVA,
    isAbovePlafond: ca > config.plafondCA,
    isAboveSeuilTVA,
    isAboveSeuilMajore,
    effectiveTaxRate,
  }
}

export function formatEur(value: number): string {
  return value.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 2 })
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)} %`
}
