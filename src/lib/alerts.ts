export interface PriceAlert {
  id: string
  symbol: string
  targetPrice: number
  condition: 'ABOVE' | 'BELOW'
  isActive: boolean // Хүрсэн сануулгын хувьд: true бол хараахан уншаагүй
  triggered: boolean
  triggeredAt: string | null
}

export const isReached = (alert: Pick<PriceAlert, 'condition' | 'targetPrice'>, price: number) =>
  alert.condition === 'ABOVE' ? price >= alert.targetPrice : price <= alert.targetPrice

// Ижил товчлолтой хэд хэдэн крипто байвал хамгийн томыг нь авна (жагсаалт том нь түрүүндээ эрэмбэлэгдсэн)
export const findBySymbol = <T extends { symbol: string }>(coins: T[], symbol: string) =>
  coins.find((coin) => coin.symbol.toUpperCase() === symbol)
