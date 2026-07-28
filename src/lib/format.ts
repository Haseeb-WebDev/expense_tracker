export function formatMoney(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(abs);

  if (amount < 0) return `-Rs. ${formatted}`;
  if (amount > 0) return `Rs. ${formatted}`;
  return `Rs. 0`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return new Intl.DateTimeFormat("en-PK", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return new Intl.DateTimeFormat("en-PK", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
