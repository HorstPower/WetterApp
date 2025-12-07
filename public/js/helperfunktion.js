
// Gibt aktuelle Kalenderwoche zurück
export function getISOCalendarWeekToDay() {
  const d = new Date()
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return weekNo;
  }


// gibt die letzte und somit die anzahl an Kalenderwochen zurück 
export function getLastISOCalendarWeek(year) {
  // 28. Dezember ist immer in der letzten ISO-Kalenderwoche
  const dec28 = new Date(year, 11, 28);
  dec28.setHours(0, 0, 0, 0);
  dec28.setDate(dec28.getDate() + 4 - (dec28.getDay() || 7));
  const yearStart = new Date(dec28.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((dec28 - yearStart) / 86400000) + 1) / 7);
  return weekNo;
}

export function setId(week,year,i) {
  if(week<10){
    return parseInt(`${year}0${week}${i}`);
  } else {
    return parseInt(`${year}${week}${i}`);
  }
}