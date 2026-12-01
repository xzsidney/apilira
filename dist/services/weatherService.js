"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pickWeatherForTime = pickWeatherForTime;
const NIGHT_WEATHERS = [
    { type: 'rain', weight: 16 },
    { type: 'storm', weight: 13 },
    { type: 'heavy_wind', weight: 14 },
    { type: 'falling_leaves', weight: 15 },
    { type: 'fog', weight: 16 },
    { type: 'snow', weight: 11 },
    { type: 'clear_night', weight: 15 },
];
const DAY_WEATHERS = [
    { type: 'sunny', weight: 60 },
    { type: 'overcast_day', weight: 40 },
];
function pickWeighted(pool) {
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
function pickWeatherForTime(nightMinutesSpent) {
    if (nightMinutesSpent >= 600) {
        return pickWeighted(DAY_WEATHERS);
    }
    return pickWeighted(NIGHT_WEATHERS);
}
