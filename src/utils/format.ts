export function formatEnergyKwh(value: number): string {
  return `${value.toLocaleString('en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} kWh`;
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatInr(amount: number): string {
  return formatCurrency(amount, 'INR');
}

export function formatUtcTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  return `${date.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
}

