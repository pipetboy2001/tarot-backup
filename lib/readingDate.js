// `reading_date` es un día de calendario ("AAAA-MM-DD", ver lib/db.js), no un
// instante: se formatea en UTC para que no se corra según la zona horaria.
// `created_at` sí es un instante y se muestra en la hora local.
export function formatReadingDate({ reading_date, created_at }, locale, options) {
  return reading_date
    ? new Date(reading_date).toLocaleDateString(locale, { ...options, timeZone: "UTC" })
    : new Date(created_at).toLocaleDateString(locale, options);
}
