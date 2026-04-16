export const cn = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(" ");

export const formatDate = (value?: string, options?: Intl.DateTimeFormatOptions) =>
  value
    ? new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
        ...options,
      }).format(new Date(value))
    : "Not set";

export const daysBetween = (futureDate: string, baseDate = new Date()) => {
  const start = new Date(baseDate.toDateString()).getTime();
  const end = new Date(new Date(futureDate).toDateString()).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
};

export const relativeRecencyLabel = (date: string) => {
  const days = daysBetween(date, new Date());
  if (days === 0) return "Today";
  if (days > 0) return `In ${days} days`;
  if (days === -1) return "Yesterday";
  return `${Math.abs(days)} days ago`;
};

export const toTitleCase = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);
