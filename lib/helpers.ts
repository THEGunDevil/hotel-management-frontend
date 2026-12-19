export function formatDateLabel(iso?: string | null) {
  if (!iso) return "—";
  const clean = String(iso).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (!match) return clean || "—";

  const [, year, month, day] = match;
  return `${day}-${month}-${year}`; // DD-MM-YYYY
}