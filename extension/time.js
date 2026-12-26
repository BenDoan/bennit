// Calendar boundaries use local time, including days with daylight saving changes.
function totals(previous, start, end) {
  const midnight = new Date(end);
  midnight.setHours(0, 0, 0, 0);
  const day = midnight.getTime();
  midnight.setDate(midnight.getDate() - (midnight.getDay() + 6) % 7);
  const week = midnight.getTime();
  const since = Math.max(start, previous?.end ?? 0);
  return {
    day, week, end,
    today: (previous?.day === day ? previous.today : 0) + Math.max(0, end - Math.max(day, since)),
    weekly: (previous?.week === week ? previous.weekly : 0) + Math.max(0, end - Math.max(week, since))
  };
}

function duration(ms) {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
}
