export function formatCAD(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNightlyRate(value: number): string {
  return `${formatCAD(value)}/night`;
}

export function formatMatchDaySurcharge(basePrice: number, surchargePercent: number): string {
  const surchargeAmount = Math.round(basePrice * surchargePercent / 100);
  return `+${formatCAD(surchargeAmount)} match-day surcharge`;
}

export function formatTotalStay(
  nightlyRate: number,
  nights: number,
  cleaningFee: number,
  serviceFee: number
): string {
  const total = nightlyRate * nights + cleaningFee + serviceFee;
  return `${formatCAD(total)} total for ${nights} night${nights > 1 ? "s" : ""}`;
}
