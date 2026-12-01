export type NightWeatherType =
  | 'rain'
  | 'storm'
  | 'heavy_wind'
  | 'falling_leaves'
  | 'fog'
  | 'snow'
  | 'clear_night';

export type DayWeatherType = 'sunny' | 'overcast_day';

export type WeatherType = NightWeatherType | DayWeatherType;

const NIGHT_WEATHERS: Array<{ type: NightWeatherType; weight: number }> = [
  { type: 'rain', weight: 16 },
  { type: 'storm', weight: 13 },
  { type: 'heavy_wind', weight: 14 },
  { type: 'falling_leaves', weight: 15 },
  { type: 'fog', weight: 16 },
  { type: 'snow', weight: 11 },
  { type: 'clear_night', weight: 15 },
];

const DAY_WEATHERS: Array<{ type: DayWeatherType; weight: number }> = [
  { type: 'sunny', weight: 60 },
  { type: 'overcast_day', weight: 40 },
];

function pickWeighted<T extends WeatherType>(pool: Array<{ type: T; weight: number }>): T {
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  let cursor = Math.random() * totalWeight;
  for (const item of pool) {
    cursor -= item.weight;
    if (cursor <= 0) {
      return item.type;
    }
  }
  return pool[0].type;
}

/**
 * Sorteia um clima coerente com o horário atual de Nocturna.
 * Jamais retorna climas diurnos (como Sol) durante a noite (nightMinutesSpent < 600).
 */
export function pickWeatherForTime(nightMinutesSpent: number): WeatherType {
  if (nightMinutesSpent >= 600) {
    return pickWeighted(DAY_WEATHERS);
  }
  return pickWeighted(NIGHT_WEATHERS);
}
