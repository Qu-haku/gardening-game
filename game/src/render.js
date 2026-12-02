// Canvas illustration, raised beds, forecast ribbon, seed dock, and ledgers.
import { CROPS, STAGE_NAMES } from './crops.js';
import { basketValue } from './market.js';
import { WEATHER, forecastNextThreeDays, plantingOutlook } from './weather.js';
import { BUTTONS, bedBounds, seedBounds } from './input.js';

export function renderGarden(ctx, garden, view, effects, now) {
  box(ctx, 0, 0, 1280, 800, P.paper);
  box(ctx, 0, 108, 1280, 556, P.path);
  renderRibbon(ctx, garden, view);
  renderGardenBeds(ctx, garden, view, effects, now);
  renderDock(ctx, garden, view);
  renderGardenEffects(ctx, view, effects);
  if (view.overlay) renderLedger(ctx, garden, view.overlay);
}

export function renderGardenBeds(ctx, garden, view, effects, now) {
  for (let i = 0; i < garden.beds.length; i++) {
    const bed = garden.beds[i];
    const { x, y, w, h } = bedBounds(i);
    const soil = bed.moisture;
    box(ctx, x + 3, y + 5, w, h, '#796449', 9);
    box(ctx, x, y, w, h, '#67442d', 8);
    box(ctx, x + 2, y + 2, w - 4, h - 9, '#b98150', 6);
    box(ctx, x + 8, y + 8, w - 16, h - 18, SOILS[soil], 4);
    box(ctx, x + 8, y + 8, w - 16, 6, SOIL_SHADE[soil], 3);
    line(ctx, x + 15, y + 4, x + w - 15, y + 4, '#dfac73', 2);
    line(ctx, x + 13, y + h - 6, x + w - 13, y + h - 6, '#d5a16c', 2);
    for (const edge of [x + 4, x + w - 4]) {
      oval(ctx, edge, y + 14, 1.7, 2, '#513623');
      oval(ctx, edge, y + h - 16, 1.7, 2, '#513623');
    }
    drawSoil(ctx, x + 9, y + 13, i, soil);
    if (bed.cropId !== null) {
      const crop = CROPS[bed.cropId];
      const bob = bed.stage === 4 && !bed.wilted ? Math.sin(now * 3 + i) * 1.5 : 0;
      const progress = effects.pops[i] / 0.18;
      const pop = progress * Math.cos((1 - progress) * 4.2) * 0.3;
      ctx.save();
      ctx.translate(x + w / 2, y + 91 + bob);
      ctx.scale(1 + pop, 1 - pop);
      if (bed.wilted) ctx.filter = 'grayscale(100%) sepia(30%) brightness(75%)';
      drawCrop(ctx, bed.cropId, bed.stage, 1);
      ctx.restore();
      if (!bed.wilted && bed.stage < 4 && bed.ageDays > 0) {
        box(ctx, x + 69, y + h - 22, 57, 7, '#342822', 3);
        box(ctx, x + 69, y + h - 22, 57 * bed.ageDays / crop.growDays, 7, crop.color, 3);
      }
      if (bed.stage === 4 && !bed.wilted) {
        oval(ctx, x + 147, y + 31 + bob, 3, 3, '#f8d879');
        oval(ctx, x + 155, y + 23 - bob, 1.7, 1.7, '#f8d879');
        oval(ctx, x + 41, y + 50, 2, 2, '#f8d879');
      }
      if (bed.wilted) label(ctx, 'WILTED', x + w / 2, y + 100, 18, P.paper, { align: 'center', weight: 800 });
    } else {
      line(ctx, x + 81, y + 61, x + 114, y + 61, SOIL_INK[soil], 2);
      line(ctx, x + 97.5, y + 49, x + 97.5, y + 73, SOIL_INK[soil], 2);
    }
    if (effects.flashes[i] > 0) {
      box(ctx, x + 8, y + 8, w - 16, h - 18, 'rgba(255,255,255,.44)', 4);
    }
    if (i === view.hover) {
      const color = view.tool === 'water' ? '#91cfed' : '#f8d879';
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      rounded(ctx, x + 1, y + 1, w - 2, h - 2, 7);
      ctx.stroke();
    }
  }
}

const P = {
  paper: '#f6efdd', moss: '#33523b', soil: '#6d4c33', rich: '#543824', wet: '#3e2a1c',
  terra: '#c96f4a', mustard: '#e3a72f', rain: '#4a7fa5', leaf: '#5d8a4a', lightLeaf: '#7fae5c',
  ink: '#2b2620', path: '#dac9a3', dark: '#223a2e', cream: '#fff2d2', muted: '#ccbfa0',
};
const DISPLAY = 'Georgia, "Times New Roman", serif';
const UI = '"Avenir Next", "Segoe UI", system-ui, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Consolas, monospace';
const SOILS = ['#d3ab76', '#a07551', P.soil, '#39271c'];
const SOIL_SHADE = ['#b88958', '#81593c', P.rich, '#281b15'];
const SOIL_INK = ['#a4784e', '#80583b', '#926b47', '#66503a'];
const HEADINGS = ['TODAY', 'TOMORROW', 'DAY AFTER'];

function rounded(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

function box(ctx, x, y, w, h, color, radius = 0) {
  ctx.fillStyle = color;
  if (!radius) ctx.fillRect(x, y, w, h);
  else {
    rounded(ctx, x, y, w, h, radius);
    ctx.fill();
  }
}

function label(ctx, text, x, y, size, color = P.ink, options = {}) {
  ctx.fillStyle = color;
  ctx.font = `${options.weight ?? 600} ${size}px ${options.font ?? UI}`;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = 'middle';
  if (options.width) ctx.fillText(text, x, y, options.width);
  else ctx.fillText(text, x, y);
}

function oval(ctx, x, y, rx, ry, color, angle = 0, outline = null) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function polygon(ctx, points, color, outline = null) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function curve(ctx, x, y, cx, cy, ex, ey, color, width) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(cx, cy, ex, ey);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawSoil(ctx, x, y, index, soil) {
  const ink = SOIL_INK[soil];
  ctx.save();
  ctx.translate(x, y);
  curve(ctx, 12, 72, 88, 58, 162, 72, ink, 2);
  curve(ctx, 20, 33, 83, 23, 157, 32, ink, 2);
  for (let dot = 0; dot < 7; dot++) {
    const px = 19 + (37 * dot + 13 * index) % 140;
    const py = 10 + (29 * dot + 7 * index) % 79;
    oval(ctx, px, py, 2.5 + dot % 2, 1.35, ink, -0.18);
  }
  if (soil === 0) {
    for (const [a, b] of [[38, 31], [128, 70], [149, 17], [29, 81]]) {
      line(ctx, a - 13, b - 9, a, b, '#986641', 2.1);
      line(ctx, a, b, a + 9, b - 5, '#986641', 2.1);
      line(ctx, a, b, a + 5, b + 14, '#986641', 2.1);
    }
  } else if (soil === 3) {
    oval(ctx, 24, 46, 11, 2, '#846e55');
    oval(ctx, 149, 80, 14, 2, '#846e55');
  }
  ctx.restore();
}

function renderRibbon(ctx, garden, view) {
  box(ctx, 0, 0, 1280, 108, P.dark);
  box(ctx, 0, 104, 1280, 4, P.mustard);
  label(ctx, 'PETRICHOR', 25, 31, 39, P.cream, { font: DISPLAY, weight: 700 });
  line(ctx, 260, 14, 260, 70, '#687d5e', 1);
  label(ctx, `DAY ${garden.day} / 28`, 276, 28, 28, P.cream, { font: MONO, weight: 800 });
  coin(ctx, 287, 60, 10);
  label(ctx, `${garden.coins}c`, 303, 61, 24, '#fad878', { font: MONO, weight: 800 });
  label(ctx, `ENERGY ${garden.energy}/10`, 483, 28, 23, P.cream, { font: MONO, weight: 800 });
  for (let i = 0; i < 10; i++) {
    box(ctx, 483 + i * 18, 48, 14, 16, i < garden.energy ? '#eabe59' : '#556950', 2);
  }
  forecastNextThreeDays(garden.forecast, garden.day).forEach((weather, i) => drawForecast(ctx, weather, i));
  const active = view.tool === 'water' ? 'WATER IN HAND' : view.tool === 'hoe' ? 'HOE IN HAND' : 'SEED IN HAND';
  label(ctx, active, 1018, 15, 18, P.cream, { align: 'center', width: 133, weight: 800 });
  if (view.tool === 'water') wateringCan(ctx, 1019, 47, 0.57, -0.14);
  else if (view.tool === 'hoe') drawHoe(ctx, 1018, 49, 0.68);
  else packet(ctx, 1018, 48, view.seedId, 0.72);
  button(ctx, BUTTONS.end, 'END DAY', P.mustard, P.ink, 25);
  label(ctx, '3-Day Rain Forecast Drives Planting & Soil Moisture (6 Crops · 24 Beds · 28 Days)',
    26, 87, 18, P.cream, { width: 783, weight: 650 });
  label(ctx, `TODAY 2×: ${CROPS[garden.wanted].name.toUpperCase()}`, 1255, 87, 22, '#fad878',
    { align: 'right', weight: 850 });

  box(ctx, 0, 108, 1280, 34, '#c8bd8d');
  const hover = garden.beds[view.hover];
  const prediction = view.tool === 'seed' || view.shot === 'cover';
  if (prediction) {
    const crop = CROPS[view.seedId];
    const outlook = plantingOutlook(garden.forecast, garden.day, crop.growDays);
    const date = outlook.readyDay > 28 ? 'PAST SPRING' : `READY D${outlook.readyDay}`;
    box(ctx, 25, 111, 543, 28, P.moss, 3);
    label(ctx, `${crop.name.toUpperCase()} (${crop.growDays}d) → ${date} · ${outlook.rainFed ? 'RAIN-FED' : 'WATCH MOISTURE'}`,
      37, 125, 21, P.cream, { width: 520, weight: 850 });
  }
  if (hover && !view.shot) {
    const crop = CROPS[hover.cropId];
    const note = crop
      ? `${crop.name} · ${hover.wilted ? 'Wilted' : STAGE_NAMES[hover.stage]} · Moisture ${hover.moisture}/3 · ${crop.growDays - hover.ageDays}d left`
      : `Empty bed · Moisture ${hover.moisture}/3`;
    label(ctx, note, prediction ? 582 : 26, 125, 19, P.ink, { width: prediction ? 670 : 820, weight: 750 });
  }
  if (!hover || view.shot || !prediction) drawSoilKey(ctx);
}

function drawSoilKey(ctx) {
  const names = ['DRY', 'DAMP', 'MOIST', 'WET'];
  label(ctx, 'SOIL', 879, 125, 18, P.ink, { weight: 850 });
  for (let i = 0; i < names.length; i++) {
    const x = 932 + i * 84;
    box(ctx, x, 116, 17, 17, SOILS[i], 2);
    label(ctx, names[i], x + 22, 125, 18, P.ink, { weight: 750 });
  }
}

function drawForecast(ctx, weather, i) {
  const x = 675 + i * 92;
  const rain = weather === 'rain';
  const fill = rain ? '#376581' : weather === 'sun' ? '#f0c76e' : '#dcd4b2';
  const ink = rain ? '#fff1da' : P.ink;
  box(ctx, x, 9, 86, 61, fill, 4);
  label(ctx, HEADINGS[i], x + 43, 19, 18, ink, { align: 'center', width: 80, weight: 800 });
  drawWeather(ctx, weather, x + 43, 39, rain ? '#f9e5b7' : '#455848');
  label(ctx, weather ? WEATHER[weather].label : '—', x + 43, 60, 18, ink,
    { align: 'center', width: 81, font: MONO, weight: 850 });
}

function drawWeather(ctx, weather, x, y, color) {
  if (!weather) return;
  if (weather === 'sun') {
    oval(ctx, x, y, 7, 7, '#a75730');
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      line(ctx, x + dx * 10, y + dy * 10, x + dx * 13, y + dy * 13, '#a75730', 1.8);
    }
  } else {
    oval(ctx, x - 8, y, 8, 5, color);
    oval(ctx, x, y - 3, 8, 7, color);
    oval(ctx, x + 9, y, 8, 5, color);
    box(ctx, x - 9, y, 18, 5, color);
    if (weather === 'rain') {
      for (const dx of [-8, 0, 8]) line(ctx, x + dx, y + 8, x + dx - 2, y + 12, '#a9dbf1', 2);
    }
  }
}

function button(ctx, rect, text, fill, color, size) {
  const { x, y, w, h } = rect;
  box(ctx, x, y + 3, w, h, '#171f17', 5);
  box(ctx, x, y, w, h, fill, 5);
  label(ctx, text, x + w / 2, y + h / 2, size, color, { align: 'center', weight: 850, width: w - 17 });
}

function coin(ctx, x, y, radius) {
  oval(ctx, x, y, radius, radius, '#edbe55', 0, '#925530');
  oval(ctx, x, y, radius * 0.57, radius * 0.67, '#f6d578', 0, '#ad743a');
}

function packet(ctx, x, y, id, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  polygon(ctx, [[-12, -14], [12, -14], [14, 14], [-14, 14]], '#efdfb4', '#725339');
  box(ctx, -11, -10, 22, 5, CROPS[id].color);
  oval(ctx, -4, 3, 3, 5, '#745231', -0.5);
  oval(ctx, 4, 6, 3, 5, '#745231', 0.55);
  ctx.restore();
}

function drawHoe(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  line(ctx, -14, 20, 13, -17, '#513923', 8);
  line(ctx, -14, 20, 13, -17, '#d9a667', 5);
  polygon(ctx, [[10, -24], [27, -11], [22, -4], [4, -18]], '#b7c9bb', '#23382f');
  ctx.restore();
}

function wateringCan(ctx, x, y, scale, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  oval(ctx, 16, -2, 14, 15, '#284b57', 0, '#20362f');
  oval(ctx, 17, -2, 9, 9, '#d2e3db', 0, '#20362f');
  polygon(ctx, [[-11, 4], [-37, -10], [-43, -7], [-39, 1], [-15, 16]], '#6a9ba7', '#20362f');
  oval(ctx, -41, -6, 7, 10, '#a7c8ca', -0.6, '#20362f');
  box(ctx, -22, -17, 42, 36, '#263d36', 8);
  box(ctx, -20, -15, 38, 32, '#69959e', 6);
  box(ctx, -16, -11, 7, 24, '#a5bdba', 3);
  oval(ctx, -1, -15, 12, 4, '#9eb9b8', 0, '#253e37');
  line(ctx, -16, 14, 12, 14, '#3d6065', 2);
  ctx.restore();
}

function drop(ctx, x, y, r, color = '#a4d9ed') {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.5);
  ctx.quadraticCurveTo(x + r * 2, y + r, x, y + r);
  ctx.quadraticCurveTo(x - r * 2, y + r, x, y - r * 1.5);
  ctx.fillStyle = color;
  ctx.fill();
  if (r > 4) {
    ctx.strokeStyle = '#28536b';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

function renderDock(ctx, garden, view) {
  box(ctx, 0, 665, 1280, 135, P.dark);
  box(ctx, 0, 665, 1280, 3, '#b99255');
  label(ctx, garden.event, 25, 680, 18, P.cream,
    { width: 750, weight: 750 });
  label(ctx, 'SEEDS  /  HARVEST', 1053, 680, 18, '#e2d4ae', { align: 'right', weight: 800 });
  for (const [tool, name] of [['water', 'WATER'], ['hoe', 'HOE']]) {
    const { x, y, w, h } = BUTTONS[tool];
    const selected = view.tool === tool;
    box(ctx, x, y, w, h, selected ? '#a6c3c0' : '#d9cfaa', 5);
    if (tool === 'water') wateringCan(ctx, x + 41, y + 34, 0.79, -0.12);
    else drawHoe(ctx, x + 34, y + 35, 1);
    label(ctx, name, x + w / 2, y + 73, 19, P.ink, { align: 'center', weight: 850 });
  }
  CROPS.forEach((crop, index) => {
    const { x, y, w, h } = seedBounds(index);
    const selected = (view.tool === 'seed' || view.shot === 'cover') && view.seedId === index;
    box(ctx, x, y, w, h, selected ? '#f1bc62' : '#e8dbb5', 5);
    if (selected) {
      ctx.strokeStyle = '#fff0b5';
      ctx.lineWidth = 2;
      rounded(ctx, x + 2, y + 2, w - 4, h - 4, 4);
      ctx.stroke();
    }
    const name = crop.name === 'Sunpop Tomato' ? ['Sunpop', 'Tomato'] : [crop.name];
    label(ctx, name[0], x + 8, y + 14, 19, P.ink, { weight: 850 });
    if (name[1]) label(ctx, name[1], x + 8, y + 33, 19, P.ink, { weight: 850 });
    ctx.save();
    ctx.translate(x + 71, y + 69);
    drawCrop(ctx, index, 4, 0.42);
    ctx.restore();
    label(ctx, `${crop.seedCost}c`, x + 8, y + 55, 19, P.ink, { font: MONO, weight: 750 });
    label(ctx, `${crop.growDays}d`, x + 8, y + 77, 19, P.ink, { font: MONO, weight: 750 });
    box(ctx, x + w - 39, y + 57, 33, 28, P.moss, 3);
    label(ctx, `×${garden.basket[index]}`, x + w - 22, y + 71, 19, P.cream,
      { align: 'center', font: MONO, weight: 850, width: 30 });
    if (garden.wanted === index) {
      box(ctx, x + w - 40, y + 6, 34, 28, '#a9442c', 3);
      label(ctx, '2×', x + w - 23, y + 20, 20, '#fff0ce', { align: 'center', font: MONO, weight: 850 });
    }
  });
  const sell = BUTTONS.sell;
  box(ctx, sell.x, sell.y, sell.w, sell.h, '#f1c373', 5);
  drawBasket(ctx, 1103, 727);
  label(ctx, `${basketValue(garden)}c`, 1130, 725, 30, P.ink, { font: MONO, weight: 850, width: 111 });
  line(ctx, 1078, 748, 1244, 748, '#a66c43', 1);
  label(ctx, 'SELL HARVEST', 1161, 766, 22, P.ink, { align: 'center', weight: 850, width: 170 });
}

function drawBasket(ctx, x, y) {
  curve(ctx, x - 13, y - 3, x, y - 29, x + 13, y - 3, '#684932', 3);
  polygon(ctx, [[x - 19, y - 5], [x + 19, y - 5], [x + 13, y + 12], [x - 13, y + 12]], '#ad7242', P.ink);
  line(ctx, x - 14, y + 3, x + 14, y + 3, '#eac082', 2);
  line(ctx, x - 12, y + 8, x + 12, y + 8, '#eac082', 2);
}

function drawCrop(ctx, id, stage, scale) {
  ctx.save();
  ctx.scale(scale, scale);
  oval(ctx, 0, 0, stage ? 38 : 20, stage ? 8 : 5, 'rgba(22,18,12,.22)');
  if (!stage) {
    oval(ctx, 0, -3, 19, 8, '#8d6342');
    for (const x of [-8, 1, 9]) oval(ctx, x, -6, 2, 2, CROPS[id].color);
  } else {
    const height = [0, 0.52, 0.73, 0.91, 1][stage];
    ctx.scale(0.64 + height * 0.36, height);
    CROP_PAINTERS[id](ctx, stage);
  }
  ctx.restore();
}

function leaf(ctx, x, y, length, width, angle, color = P.lightLeaf) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, width * 0.38);
  ctx.quadraticCurveTo(-width, -length * 0.48, 0, -length);
  ctx.quadraticCurveTo(width, -length * 0.5, 0, width * 0.38);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#2e4e36';
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, 0, 0, 0, -length * 0.68, '#cee397', 1.25);
  ctx.restore();
}

function stem(ctx, x, y, cx, cy, ex, ey) {
  curve(ctx, x, y, cx, cy, ex, ey, '#2c4a30', 7);
  curve(ctx, x, y, cx, cy, ex, ey, '#93b963', 3.2);
}

function snappea(ctx, stage) {
  stem(ctx, -6, -1, -27, -38, 3, -75);
  stem(ctx, 2, -3, 26, -32, 24, -65);
  curve(ctx, 3, -73, 19, -87, 20, -67, '#b2cd72', 2.5);
  leaf(ctx, -15, -26, 24, 13, -1.05);
  leaf(ctx, -13, -40, 24, 15, 1.06, '#99b454');
  leaf(ctx, 17, -23, 24, 13, 1.38);
  leaf(ctx, 24, -48, 20, 12, 0.92, '#9ec269');
  leaf(ctx, -3, -58, 22, 12, -0.81);
  if (stage < 3) return;
  for (const [x, y, tilt] of [[-21, -42, 0.31], [14, -53, -0.28], [31, -38, -0.36]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    oval(ctx, 0, 6, 7, stage === 4 ? 16 : 10, '#c8d968', 0.1, '#3c5e35');
    if (stage === 4) {
      for (const dy of [-1, 6, 13]) oval(ctx, -1, dy, 3, 3, '#eced9e');
    }
    ctx.restore();
  }
}

function mooncarrot(ctx, stage) {
  for (const [x, y, angle] of [[-19, -7, -0.19], [3, -6, 0.04], [23, -5, 0.23]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    stem(ctx, 0, 0, -4, -28, 0, -50);
    for (const [dx, dy, turn] of [[-1, -15, -0.9], [0, -23, 0.94], [-2, -34, -0.72], [0, -43, 0.45]]) {
      leaf(ctx, dx, dy, 21, 8, turn, '#90b34e');
    }
    const root = stage === 4 ? 23 : stage === 3 ? 14 : 5;
    polygon(ctx, [[-9, -4], [8, -4], [5, root * 0.58], [0, root], [-5, root * 0.54]], '#e68b44', '#76402b');
    line(ctx, -4, 0, 1, 1, '#ffd18a', 1.5);
    ctx.restore();
  }
}

function sunpopTomato(ctx, stage) {
  stem(ctx, 1, -1, -5, -44, 0, -68);
  stem(ctx, 0, -12, -15, -31, -33, -43);
  stem(ctx, 0, -17, 22, -33, 35, -52);
  for (const [x, y, length, angle] of [[-15, -17, 32, -1.05], [16, -17, 34, 1], [-20, -36, 28, -0.96],
    [19, -38, 26, 0.88], [0, -56, 25, -0.27], [8, -53, 27, 1.06]]) {
    leaf(ctx, x, y, length, 17, angle, y < -30 ? '#86aa58' : '#6d964c');
  }
  if (stage < 2) return;
  const fruit = stage === 4 ? 12 : stage === 3 ? 9 : 4.8;
  for (const [x, y] of [[-28, -27], [-5, -39], [23, -24], [29, -50]]) {
    oval(ctx, x, y, fruit, fruit * 0.91, stage >= 3 ? '#e96245' : '#c8b65a', 0, '#813d2d');
    oval(ctx, x - fruit * 0.31, y - fruit * 0.2, fruit * 0.25, fruit * 0.14, '#ffc18b', -0.5);
    line(ctx, x - 4, y - fruit, x + 3, y - fruit + 2, '#315736', 2.7);
  }
}

function puffcorn(ctx, stage) {
  for (const [x, top] of [[-15, -70], [8, -91], [25, -58]]) {
    stem(ctx, x - 4, 0, x, top * 0.5, x, top);
    leaf(ctx, x - 1, -22, 31, 12, -0.83, '#82a953');
    leaf(ctx, x + 1, -32, 31, 12, 0.93, '#a4bc55');
    leaf(ctx, x, top * 0.73, 22, 9, 0.52, '#6f9b4e');
    if (stage < 2) continue;
    const size = stage === 4 ? 14 : stage === 3 ? 11 : 7;
    oval(ctx, x + 1, top * 0.63, 6.5, size, '#f3cb64', 0.22, '#7c6235');
    if (stage >= 3) {
      for (const dy of [-5, 0, 5]) {
        oval(ctx, x - 1, top * 0.63 + dy, 1.5, 1.5, '#fff0a3');
        oval(ctx, x + 3, top * 0.63 + dy, 1.5, 1.5, '#fff0a3');
      }
    }
  }
}

function berrywhisp(ctx, stage) {
  stem(ctx, -2, -1, -7, -22, -32, -31);
  stem(ctx, 3, -1, 5, -29, 28, -44);
  stem(ctx, 0, -1, -3, -26, 1, -53);
  for (const [x, y, angle] of [[-22, -12, -1.36], [-21, -23, -0.85], [-4, -27, -0.62], [3, -38, 0.26],
    [17, -23, 0.79], [24, -28, 0.9], [21, -11, 1.25], [8, -11, 0.42]]) {
    leaf(ctx, x, y, 24, 15, angle, '#719d78');
  }
  const berries = stage === 4 ? 8 : stage === 3 ? 5 : stage === 2 ? 3 : 1;
  const spots = [[-21, -17], [22, -29], [4, -35], [-35, -26], [30, -13], [3, -15], [-9, -25], [39, -24]];
  for (let i = 0; i < berries; i++) {
    const [x, y] = spots[i];
    const r = stage === 4 ? 7.5 : 5.2;
    oval(ctx, x, y, r, r, '#8983bb', 0, '#3e3b60');
    oval(ctx, x - 1.7, y - 2, 2, 1.8, '#dbcded');
  }
}

function goldmelon(ctx, stage) {
  stem(ctx, -44, -6, -24, -19, 6, -14);
  stem(ctx, -7, -8, 18, -38, 49, -20);
  curve(ctx, 39, -22, 56, -31, 56, -11, '#b2c569', 2.6);
  for (const [x, y, angle] of [[-35, -10, -0.89], [-18, -10, -0.39], [16, -21, 0.46], [32, -16, 0.72], [47, -19, 1.4]]) {
    leaf(ctx, x, y, 24, 17, angle, '#89a84d');
  }
  if (stage < 2) return;
  const r = [0, 0, 10, 17, 29][stage];
  oval(ctx, -1, -r * 0.66, r * 1.28, r * 0.83, '#e7ab43', -0.1, '#6b502b');
  for (const dx of [-0.78, -0.24, 0.33, 0.76]) {
    curve(ctx, r * dx - 3, -r * 1.38, r * dx * 1.6, -r * 0.92, r * dx + 1, r * 0.1,
      '#9e803a', r * 0.115);
  }
  oval(ctx, -r * 0.33, -r * 1.09, r * 0.29, r * 0.09, '#f9d278', -0.22);
}

const CROP_PAINTERS = [snappea, mooncarrot, sunpopTomato, puffcorn, berrywhisp, goldmelon];

function renderGardenEffects(ctx, view, effects) {
  if (view.tool === 'water' && view.hover >= 0 && view.cursor) {
    const { x, y } = view.cursor;
    const staged = view.shot === 'water';
    wateringCan(ctx, Math.min(1220, x + 15), y - 18, 1, staged ? -0.48 : -0.24);
    drop(ctx, x - 26, y + 2, 5);
    drop(ctx, x - 34, y + 18, 4.5);
    if (staged) {
      drop(ctx, x - 46, y + 33, 5);
      drop(ctx, x - 56, y + 47, 4.5);
    }
  }
  for (const particle of effects.particles) {
    if (particle.life <= 0) continue;
    ctx.globalAlpha = Math.min(1, particle.life * 4);
    if (particle.kind === 'coin') coin(ctx, particle.x, particle.y, 4);
    else drop(ctx, particle.x, particle.y, 3.8);
  }
  ctx.globalAlpha = 1;
  const tag = view.tag ?? effects.tag;
  if (!tag) return;
  const { x, y, w } = bedBounds(tag.index);
  const harvest = tag.kind === 'harvest';
  const width = harvest ? 340 : 197;
  const center = Math.max(width / 2 + 12, Math.min(1268 - width / 2, x + w / 2));
  const tagY = Math.max(149, y - 6 - (tag.life === undefined ? 0 : (1 - Math.min(1, tag.life)) * 35));
  ctx.globalAlpha = tag.life === undefined ? 1 : Math.min(1, tag.life * 3.5);
  box(ctx, center - width / 2, tagY, width, harvest ? 48 : 34, harvest ? '#f5cd72' : '#376581', 4);
  label(ctx, tag.text, center, tagY + (harvest ? 24 : 17), harvest ? 36 : 21, harvest ? P.ink : P.cream,
    { align: 'center', width: width - 12, font: MONO, weight: 850 });
  ctx.globalAlpha = 1;
}

function renderLedger(ctx, garden, overlay) {
  box(ctx, 0, 0, 1280, 800, 'rgba(31,36,25,.67)');
  if (overlay.kind === 'end') {
    renderSeasonLedger(ctx, garden);
    return;
  }
  const summary = overlay.summary;
  ledgerPaper(ctx, 433, 224, 414, 324);
  label(ctx, `DAY ${summary.day} · FIELD NOTES`, 640, 265, 30, P.moss, { align: 'center', font: DISPLAY, weight: 800 });
  label(ctx, WEATHER[summary.weather].result, 640, 307, 20, P.ink, { align: 'center', width: 362 });
  ledgerRow(ctx, 'Beds that grew', summary.grew, 459, 820, 355);
  ledgerRow(ctx, 'Basket value', `${summary.basket}c`, 459, 820, 393);
  ledgerRow(ctx, 'Coins on hand', `${summary.coins}c`, 459, 820, 431);
  button(ctx, BUTTONS.continue, 'CONTINUE', P.moss, P.cream, 24);
}

function ledgerPaper(ctx, x, y, width, height) {
  box(ctx, x + 7, y + 9, width, height, '#242b1f', 8);
  box(ctx, x, y, width, height, '#d2ae70', 7);
  box(ctx, x + 5, y + 5, width - 10, height - 10, P.paper, 4);
  ctx.strokeStyle = '#bda67b';
  ctx.lineWidth = 1.4;
  rounded(ctx, x + 14, y + 14, width - 28, height - 28, 2);
  ctx.stroke();
}

function ledgerRow(ctx, title, value, left, right, y) {
  label(ctx, title, left, y, 24, P.ink, { weight: 650 });
  label(ctx, String(value), right, y, 27, P.moss, { align: 'right', font: MONO, weight: 850 });
  line(ctx, left, y + 18, right, y + 18, '#d1be99', 1.2);
}

function renderSeasonLedger(ctx, garden) {
  const stats = garden.stats;
  const basket = basketValue(garden);
  const score = garden.coins + basket;
  ledgerPaper(ctx, 352, 112, 576, 583);
  label(ctx, 'SPRING LEDGER — DAY 28/28', 640, 150, 32, P.moss,
    { align: 'center', font: DISPLAY, weight: 800, width: 512 });
  line(ctx, 389, 174, 891, 174, '#a67e4b', 2);
  label(ctx, 'SEASON ONE OF THE ALMANAC YEAR', 640, 196, 17, P.moss, { align: 'center', weight: 800 });
  const rows = [
    ['Total earned', `${stats.totalEarned}c`],
    ['Crops harvested', stats.harvestedCount],
    ['Beds planted', stats.plantedCount],
    ['Rain-Fed Growths', stats.rainFedGrowths],
    ['Wanted 2× Bonus', `${stats.wantedBonus}c`],
    ['Beds wilted', stats.wiltedCount],
  ];
  rows.forEach(([name, value], i) => ledgerRow(ctx, name, value, 390, 890, 224 + i * 41));
  box(ctx, 382, 464, 516, 91, P.moss, 4);
  label(ctx, 'FINAL SCORE', 403, 491, 23, P.cream, { weight: 850 });
  label(ctx, `${garden.coins}c banked + ${basket}c basket`, 403, 528, 21, '#e4d7ad', { font: MONO, weight: 700 });
  label(ctx, String(score), 875, 506, 55, '#f6cb67', { align: 'right', font: MONO, weight: 850, width: 173 });
  const verdict = stats.rainFedGrowths > 0
    ? 'The forecast was your second watering can.'
    : 'Next spring, let the rain work for you.';
  label(ctx, verdict, 640, 583, 24, P.moss, { align: 'center', font: DISPLAY, weight: 700 });
  button(ctx, BUTTONS.restart, 'NEW SPRING', P.mustard, P.ink, 24);
}
