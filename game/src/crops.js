// Crop economics and the stage names used by the garden and seed dock.
export const CROPS = [
  { name: 'Snappea', seedCost: 3, growDays: 2, waterNeed: 1, sellPrice: 7, color: '#a8cf69' },
  { name: 'Mooncarrot', seedCost: 4, growDays: 3, waterNeed: 1, sellPrice: 10, color: '#ee984e' },
  { name: 'Sunpop Tomato', seedCost: 6, growDays: 4, waterNeed: 2, sellPrice: 16, color: '#ee7252' },
  { name: 'Puffcorn', seedCost: 7, growDays: 5, waterNeed: 2, sellPrice: 20, color: '#f5cc5f' },
  { name: 'Berrywhisp', seedCost: 9, growDays: 6, waterNeed: 2, sellPrice: 27, color: '#a8a9df' },
  { name: 'Goldmelon', seedCost: 12, growDays: 7, waterNeed: 3, sellPrice: 38, color: '#e6ae44' },
];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Growing', 'Mature'];

export function cropStage(ageDays, growDays) {
  if (!ageDays) return 0;
  if (ageDays >= growDays) return 4;
  return Math.ceil(3 * ageDays / growDays);
}
