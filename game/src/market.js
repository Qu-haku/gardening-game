// Daily Wanted crop, basket appraisal, and settlement.
import { CROPS } from './crops.js';
import { randomInt } from './random.js';

export function pickDailyWantedCrop(random, previous = -1) {
  if (previous < 0) return randomInt(random, CROPS.length);
  const pick = randomInt(random, CROPS.length - 1);
  return pick < previous ? pick : pick + 1;
}

export function cropPrice(cropId, wanted) {
  return CROPS[cropId].sellPrice * (cropId === wanted ? 2 : 1);
}

export function basketValue(garden) {
  return garden.basket.reduce((total, count, id) => total + count * cropPrice(id, garden.wanted), 0);
}

export function sellHarvest(garden) {
  const value = basketValue(garden);
  const bonus = garden.basket[garden.wanted] * CROPS[garden.wanted].sellPrice;
  garden.stats.wantedBonus += bonus;
  garden.stats.totalEarned += value;
  garden.coins += value;
  garden.basket.fill(0);
  return value;
}
