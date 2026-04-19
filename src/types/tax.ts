export type ActivityType =
  | "vente_marchandises"
  | "services_artisanaux_bic"
  | "services_commerciaux_bic"
  | "liberale_bnc"
  | "liberale_cipav"

export interface ActivityConfig {
  label: string
  cotisationsSociales: number
  versementLiberatoire: number
  abattement: number
  plafondCA: number
  seuilTVA: number
  seuilTVAMajore: number
  cfpRate: number
}

export interface Purchase {
  id: string
  description: string
  amountHT: number
  tvaRate: number
}

export interface TaxInputs {
  chiffreAffaires: number
  activityType: ActivityType
  hasVersementLiberatoire: boolean
  hasACRE: boolean
  purchases: Purchase[]
  isFirstYear: boolean
}

export interface TaxResults {
  chiffreAffaires: number
  cotisationsSociales: number
  cotisationsSocialesEffective: number
  versementLiberatoire: number | null
  abattementAmount: number
  revenuImposable: number
  totalCharges: number
  revenueNet: number
  tvaCollectee: number
  tvaDeductible: number
  tvaSolde: number
  isTVAExempt: boolean
  tvaWarning: string | null
  cfeNote: string
  acreReduction: number
  plafondCA: number
  seuilTVA: number
  isAbovePlafond: boolean
  isAboveSeuilTVA: boolean
  isAboveSeuilMajore: boolean
  effectiveTaxRate: number
}

export const TVA_RATES = [0, 5.5, 10, 20] as const
export type TVARate = (typeof TVA_RATES)[number]
