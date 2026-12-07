/**
 * Valida la clave introducida ignorando espacios laterales y diferencias de mayúsculas.
 */
window.validateAccessCode = function(input, expectedCode) {
  if (typeof input !== "string" || typeof expectedCode !== "string") {
    return false;
  }
  return input.trim().toLowerCase() === expectedCode.trim().toLowerCase();
}

/**
 * Calcula la diferencia exacta de calendario (meses, días, horas, minutos, segundos)
 * entre startDate y currentDate.
 */
window.calculateElapsedParts = function(startDate, currentDate = new Date()) {
  const start = startDate instanceof Date ? startDate : new Date(startDate);
  const now = currentDate instanceof Date ? currentDate : new Date(currentDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(now.getTime()) || now < start) {
    return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());

  const anchor = new Date(start);
  anchor.setMonth(start.getMonth() + months);

  if (anchor > now) {
    months -= 1;
    anchor.setTime(start.getTime());
    anchor.setMonth(start.getMonth() + months);
  }

  let diffMs = now.getTime() - anchor.getTime();

  const secondMs = 1000;
  const minuteMs = secondMs * 60;
  const hourMs = minuteMs * 60;
  const dayMs = hourMs * 24;

  const days = Math.floor(diffMs / dayMs);
  diffMs %= dayMs;

  const hours = Math.floor(diffMs / hourMs);
  diffMs %= hourMs;

  const minutes = Math.floor(diffMs / minuteMs);
  diffMs %= minuteMs;

  const seconds = Math.floor(diffMs / secondMs);

  return { months, days, hours, minutes, seconds };
}


