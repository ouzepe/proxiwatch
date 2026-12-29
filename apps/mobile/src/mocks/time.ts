/** Date ISO relative à maintenant (données factices). */
export function minutesAgo(min: number): string {
  return new Date(Date.now() - min * 60_000).toISOString();
}

/** Date ISO à une heure donnée, aujourd'hui ou il y a N jours. */
export function atTime(hours: number, minutes: number, daysAgo = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}
