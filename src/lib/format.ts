const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const exact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Prices are stored in cents. Round amounts drop the ".00". */
export function formatPrice(cents: number) {
  return cents % 100 === 0 ? whole.format(cents / 100) : exact.format(cents / 100);
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

/** Orders are numbered from BSG-1001 upward. */
export function formatOrderNumber(id: number) {
  return `BSG-${1000 + id}`;
}

export function parseOrderNumber(value: string) {
  const match = /^\s*(?:BSG)?[\s-]*(\d{4,9})\s*$/i.exec(value);
  if (!match) return null;
  const id = Number(match[1]) - 1000;
  return id > 0 ? id : null;
}

const longDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: Date) {
  return longDate.format(date);
}

/** "Mon, Jan 5 to Wed, Jan 7", counting business days only. */
export function deliveryWindow(from: Date, minDays: number, maxDays: number) {
  return `${shortDate.format(addBusinessDays(from, minDays))} to ${shortDate.format(addBusinessDays(from, maxDays))}`;
}

function addBusinessDays(from: Date, days: number) {
  const date = new Date(from);
  let left = days;
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) left -= 1;
  }
  return date;
}
