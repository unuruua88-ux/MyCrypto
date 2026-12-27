// AI зургаас уншиж чадаагүй үнийг зураасаар үзүүлнэ
export const formatPrice = (value?: number | null) =>
  value == null ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: 8 })
