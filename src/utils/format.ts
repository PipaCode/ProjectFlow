export const currencyFormatter = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "AOA",
  maximumFractionDigits: 0,
});

export const shortDateFormatter = new Intl.DateTimeFormat("pt-PT", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export const relativeDate = (value: string) => {
  const now = new Date();
  const date = new Date(value);
  const diffHours = Math.round((date.getTime() - now.getTime()) / (1000 * 60 * 60));

  if (Math.abs(diffHours) < 24) {
    if (diffHours >= 0) {
      return `Hoje, ${date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}`;
    }
    return `${Math.abs(diffHours)}h atrás`;
  }

  return shortDateFormatter.format(date);
};

export const formatNumber = (value: number) => new Intl.NumberFormat("pt-PT").format(value);
