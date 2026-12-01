// Season forecast, soil moisture carryover, and planting outlook.
export function generateSeasonForecast(random) {
  return Array.from({ length: 28 }, () => {
    const roll = random();
    return roll < 0.45 ? 'sun' : roll < 0.75 ? 'cloud' : 'rain';
  });
}

export function forecastNextThreeDays(forecast, day) {
  return [forecast[day - 1], forecast[day], forecast[day + 1]];
}

export function applyRainAndEvaporation(moisture, weather) {
  const delta = weather === 'rain' ? 2 : weather === 'sun' ? -1 : 0;
  return Math.max(0, Math.min(3, moisture + delta - 1));
}

export function plantingOutlook(forecast, day, growDays) {
  return {
    readyDay: day + growDays,
    rainFed: forecastNextThreeDays(forecast, day).slice(0, growDays).includes('rain'),
  };
}

export const WEATHER = {
  sun: { label: 'SUN −1', result: 'Sun. Every bed dried by 2.' },
  cloud: { label: 'CLOUDY', result: 'Cloudy. Every bed dried by 1.' },
  rain: { label: 'RAIN +2', result: 'Rain! Every bed +2 water before evaporation.' },
};
