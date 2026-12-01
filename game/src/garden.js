// Garden state, bed actions, crop growth, and end-of-day resolution.
import { CROPS, cropStage } from './crops.js';
import { mulberry32 } from './random.js';
import { generateSeasonForecast, applyRainAndEvaporation, WEATHER } from './weather.js';
import { basketValue, cropPrice, pickDailyWantedCrop } from './market.js';

export function createGarden(seed) {
  const marketRandom = mulberry32(seed ^ 0x890df21);
  return {
    day: 1,
    coins: 40,
    energy: 10,
    beds: Array.from({ length: 24 }, () => emptyBed(1)),
    basket: CROPS.map(() => 0),
    forecast: generateSeasonForecast(mulberry32(seed)),
    marketRandom,
    wanted: pickDailyWantedCrop(marketRandom),
    stats: { totalEarned: 0, harvestedCount: 0, plantedCount: 0, rainFedGrowths: 0, wantedBonus: 0, wiltedCount: 0 },
    event: 'Choose a seed and plant for the rain ahead.',
    finished: false,
  };
}

export function emptyBed(moisture) {
  return { cropId: null, stage: 0, ageDays: 0, moisture, dryDays: 0, wilted: false };
}

export function tendBed(garden, index, tool, seedId) {
  const bed = garden.beds[index];
  const fail = message => ({ kind: 'error', message });
  if (garden.energy === 0) return fail('Energy spent. End the day to rest.');
  let result;
  if (bed.stage === 4 && !bed.wilted) {
    const cropId = bed.cropId;
    const value = cropPrice(cropId, garden.wanted);
    garden.basket[cropId]++;
    garden.stats.harvestedCount++;
    garden.beds[index] = emptyBed(bed.moisture);
    result = { kind: 'harvest', value, cropId, message: `${CROPS[cropId].name} added to the basket.` };
  } else if (tool === 'water') {
    const gain = Math.min(2, 3 - bed.moisture);
    if (gain === 0) return fail('This bed is already soaked.');
    bed.moisture += gain;
    result = { kind: 'water', gain, message: `Watered the bed · +${gain} moisture.` };
  } else if (tool === 'hoe') {
    if (bed.cropId !== null && !bed.wilted) return fail('This crop is still growing.');
    garden.beds[index] = emptyBed(bed.moisture);
    result = { kind: 'clear', message: 'Bed cleared and ready for seed.' };
  } else {
    const crop = CROPS[seedId];
    if (bed.cropId !== null) return fail('Choose an empty bed.');
    if (garden.coins < crop.seedCost) return fail('Sell harvest to buy more seed.');
    garden.coins -= crop.seedCost;
    garden.stats.plantedCount++;
    bed.cropId = seedId;
    result = { kind: 'plant', message: `Planted ${crop.name} · needs moisture ${crop.waterNeed}.` };
  }
  garden.energy--;
  return result;
}

export function stepCropGrowth(bed) {
  if (bed.cropId === null || bed.wilted) return '';
  const crop = CROPS[bed.cropId];
  bed.dryDays = bed.moisture === 0 ? bed.dryDays + 1 : 0;
  if (bed.dryDays >= 2) {
    bed.wilted = true;
    return 'wilt';
  }
  if (bed.stage === 4 || bed.moisture < crop.waterNeed) return '';
  bed.ageDays++;
  bed.stage = cropStage(bed.ageDays, crop.growDays);
  return bed.stage === 4 ? 'mature' : 'grow';
}

export function resolveGardenDay(garden) {
  const day = garden.day;
  const weather = garden.forecast[day - 1];
  const summary = { day, weather, grew: 0, matured: [], basket: basketValue(garden), coins: garden.coins };
  garden.beds.forEach((bed, index) => {
    bed.moisture = applyRainAndEvaporation(bed.moisture, weather);
    const result = stepCropGrowth(bed);
    if (result === 'wilt') garden.stats.wiltedCount++;
    if (result === 'grow' || result === 'mature') {
      summary.grew++;
      if (weather === 'rain') garden.stats.rainFedGrowths++;
    }
    if (result === 'mature') summary.matured.push(index);
  });
  garden.event = WEATHER[weather].result;
  if (day === 28) {
    garden.finished = true;
  } else {
    garden.day++;
    garden.energy = 10;
    garden.wanted = pickDailyWantedCrop(garden.marketRandom, garden.wanted);
  }
  return summary;
}
