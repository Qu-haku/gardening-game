// Seed parsing and reproducible editorial scenes rendered by the live game.
import { CROPS } from './crops.js';
import { createGarden, emptyBed } from './garden.js';
import { bedBounds } from './input.js';

export function readSceneQuery(search) {
  const params = new URLSearchParams(search);
  const value = params.get('seed');
  const seed = value !== null && /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : 1;
  const shot = params.get('shot');
  return { seed, shot: ['cover', 'water', 'harvest', 'end'].includes(shot) ? shot : null };
}

export function stageGarden(seed, shot) {
  const garden = createGarden(seed);
  const view = { tool: 'seed', seedId: 1, hover: -1, cursor: null, overlay: null, shot };
  if (!shot) return { garden, view };

  garden.day = 9;
  garden.energy = 6;
  garden.coins = 57;
  garden.wanted = 2;
  garden.basket = [3, 2, 0, 0, 0, 0];
  garden.forecast.splice(8, 5, 'cloud', 'sun', 'rain', 'cloud', 'rain');
  garden.beds = COVER_BEDS.map(([id, stage, moisture]) => stagedBed(id, stage, moisture));
  garden.event = 'Spring, season one of the almanac year. Rain arrives on Day 11.';
  view.tool = 'water';
  view.hover = 10;
  view.cursor = bedCursor(10);

  if (shot === 'water') {
    garden.day = 10;
    garden.energy = 4;
    view.hover = 9;
    view.cursor = bedCursor(9);
    garden.beds[9] = stagedBed(2, 2, 0);
    view.tag = { index: 9, text: '+2 MOISTURE', kind: 'water' };
    garden.event = 'Sun dries the beds today. Rain arrives tomorrow.';
  }
  if (shot === 'harvest' || shot === 'end') {
    const isEnd = shot === 'end';
    garden.day = isEnd ? 28 : 12;
    garden.coins = isEnd ? 892 : 148;
    garden.energy = isEnd ? 0 : 7;
    garden.wanted = 5;
    garden.basket = isEnd ? [2, 1, 2, 1, 1, 2] : [5, 3, 4, 2, 3, 2];
    garden.beds = RIPE_BEDS.map(([id, stage]) => stagedBed(id, stage, 3));
    garden.event = 'Rain! Every bed +2 water before evaporation.';
    view.tool = 'hoe';
    view.hover = isEnd ? -1 : 9;
    view.cursor = null;
    if (isEnd) {
      garden.finished = true;
      garden.stats = { totalEarned: 1147, harvestedCount: 82, plantedCount: 106, rainFedGrowths: 124, wantedBonus: 241, wiltedCount: 0 };
      view.overlay = { kind: 'end' };
    } else {
      view.tag = { index: 9, text: '+76c (2× WANTED)', kind: 'harvest' };
    }
  }
  return { garden, view };
}

function stagedBed(id, stage, moisture) {
  const bed = emptyBed(moisture);
  if (id < 0) return bed;
  const days = CROPS[id].growDays;
  return { ...bed, cropId: id, stage, ageDays: stage === 4 ? days : Math.floor(days * stage / 3.6) };
}

function bedCursor(index) {
  const bed = bedBounds(index);
  return { x: bed.x + 126, y: bed.y + 55 };
}

const COVER_BEDS = [
  [0, 4, 2], [1, 3, 1], [2, 4, 2], [3, 2, 3], [5, 0, 1], [4, 1, 0],
  [1, 3, 2], [0, 4, 3], [3, 3, 1], [2, 2, 0], [3, 2, 0], [2, 3, 3],
  [5, 2, 3], [2, 3, 2], [0, 4, 0], [1, 2, 2], [4, 3, 1], [0, 4, 3],
  [1, 0, 2], [1, 3, 2], [-1, 0, 0], [5, 1, 3], [3, 2, 2], [4, 4, 1],
];

const RIPE_BEDS = [
  [2, 4], [3, 4], [0, 4], [4, 4], [1, 3], [5, 4],
  [4, 4], [1, 4], [2, 4], [5, 4], [0, 4], [3, 4],
  [5, 4], [0, 4], [3, 4], [2, 4], [4, 4], [1, 4],
  [1, 4], [5, 4], [4, 4], [0, 4], [3, 3], [2, 4],
];
