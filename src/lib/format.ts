export function formatOrderDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);
}

export function formatOrderTime(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(d);
}

export function formatOrderDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return `${formatOrderDate(d)}, ${formatOrderTime(d)}`;
}

export const ORDER_STATUS_OPTIONS = [
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

export const PAYMENT_STATUS_OPTIONS = [
  "PENDING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
] as const;

export function getOrderStatusBadgeClass(status: string): string {
  switch (status.toUpperCase()) {
    case "DELIVERED":
      return "bg-emerald-950/80 text-emerald-300 border-emerald-500/50";
    case "SHIPPED":
      return "bg-sky-950/80 text-sky-300 border-sky-500/50";
    case "PROCESSING":
      return "bg-amber-950/80 text-amber-300 border-amber-500/50";
    case "CONFIRMED":
      return "bg-[#111111] text-[#39FF14] border-[#39FF14]/50";
    case "CANCELLED":
      return "bg-rose-950/80 text-rose-300 border-rose-500/50";
    case "REFUNDED":
      return "bg-purple-950/80 text-purple-300 border-purple-500/50";
    default:
      return "bg-[#222222] text-[#CCCCCC] border-[#444444]";
  }
}

export function getPaymentStatusBadgeClass(status: string): string {
  switch (status.toUpperCase()) {
    case "COMPLETED":
      return "bg-emerald-950/60 text-emerald-300 border-emerald-500/40";
    case "PENDING":
      return "bg-amber-950/60 text-amber-300 border-amber-500/40";
    case "FAILED":
      return "bg-rose-950/60 text-rose-300 border-rose-500/40";
    case "REFUNDED":
      return "bg-purple-950/60 text-purple-300 border-purple-500/40";
    default:
      return "bg-[#222222] text-[#AAAAAA] border-[#444444]";
  }
}

export function formatINR(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function isValidImageSrc(src?: string | null): src is string {
  if (!src) return false;
  const trimmed = src.trim();
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:image/")
  );
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: unknown[][]
): void {
  const csv = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
