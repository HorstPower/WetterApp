

// Kalenderwoche startet vor heute 
// Start = anfang der aktuellen KW
// Ende = Ende der aktuellen KW
export function getWeekStartandEnd(date = new Date()) {
  
  // Montag als Wochenstart (0 = Sonntag, 1 = Montag, ...)
  const day = date.getDay();

  const diffToMonday = (day === 0 ? -6 : 1) - day;
  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  // Formatieren als yyyy-mm-dd
  const toISO = d => d.toISOString().slice(0, 10);

  return {
    start: toISO(monday),
    end: toISO(sunday)
  };
}


export function getISOCalendarWeek(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return weekNo;
}

export function getDateStringFromYearWeekDay(year, week, weekday){
  // Erster Tag der Kalenderwoche (Montag)
  const firstDayOfYear = new Date(year, 0, 1);
  const daysOffset = (week - 1) * 7 + (weekday);
  // ISO: Montag ist Tag 1
  const date = new Date(year, 0, 1 + daysOffset - (firstDayOfYear.getDay() === 0 ? 6 : firstDayOfYear.getDay() - 1));
  // Format: yyyy-mm-dd
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}