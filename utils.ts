
export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getDaysInYear = (year: number) => {
  const days = [];
  const date = new Date(year, 0, 1);
  while (date.getFullYear() === year) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
};

export const getWeeks = (days: Date[]) => {
  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];

  // Align with the first Sunday/Monday (GitHub uses Sunday-start)
  const firstDay = days[0];
  const padding = firstDay.getDay(); 
  for (let i = 0; i < padding; i++) {
    currentWeek.push(null as any);
  }

  days.forEach((day) => {
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(day);
  });

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null as any);
    }
    weeks.push(currentWeek);
  }

  return weeks;
};

export const calculateStreak = (logs: Record<string, any>) => {
  let streak = 0;
  const today = new Date();
  const checkDate = new Date(today);
  
  while (true) {
    const dateStr = formatDate(checkDate);
    if (logs[dateStr]?.status) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // If today is not logged, check yesterday. If yesterday is also not logged, streak ends.
      if (dateStr === formatDate(today)) {
          checkDate.setDate(checkDate.getDate() - 1);
          continue;
      }
      break;
    }
  }
  return streak;
};
