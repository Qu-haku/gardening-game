// Canvas hit regions, pointer mapping, and keyboard controls.
export function bedBounds(index) {
  return { x: 25 + index % 6 * 207, y: 149 + Math.floor(index / 6) * 130, w: 195, h: 121 };
}

export function seedBounds(index) {
  return { x: 191 + index * 145, y: 693, w: 137, h: 92 };
}

export const BUTTONS = {
  water: { x: 25, y: 693, w: 74, h: 92 },
  hoe: { x: 105, y: 693, w: 74, h: 92 },
  sell: { x: 1067, y: 693, w: 188, h: 92 },
  end: { x: 1093, y: 16, w: 161, h: 58 },
  continue: { x: 502, y: 470, w: 276, h: 55 },
  restart: { x: 504, y: 615, w: 272, h: 54 },
};

export function bindGardenInput(canvas, handlers) {
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 1280 / rect.width, y: (event.clientY - rect.top) * 800 / rect.height };
  }

  function contains(rect, x, y) {
    return x >= rect.x && y >= rect.y && x < rect.x + rect.w && y < rect.y + rect.h;
  }

  function bedAt({ x, y }) {
    const col = Math.floor((x - 25) / 207);
    const row = Math.floor((y - 149) / 130);
    const index = row * 6 + col;
    return col >= 0 && col < 6 && row >= 0 && row < 4 && contains(bedBounds(index), x, y) ? index : -1;
  }

  canvas.addEventListener('pointermove', event => {
    const cursor = point(event);
    handlers.hover(bedAt(cursor), cursor);
  });
  canvas.addEventListener('pointerleave', () => handlers.hover(-1, null));
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const cursor = point(event);
    handlers.unlock();
    const modal = handlers.overlay();
    const hits = name => contains(BUTTONS[name], cursor.x, cursor.y);
    if (modal) {
      if (hits(modal === 'end' ? 'restart' : 'continue')) handlers.advance();
      return;
    }
    const bed = bedAt(cursor);
    handlers.hover(bed, cursor);
    if (bed >= 0) handlers.tend(bed);
    else if (hits('end')) handlers.advance();
    else if (hits('sell')) handlers.sell();
    else if (hits('water')) handlers.select('water');
    else if (hits('hoe')) handlers.select('hoe');
    else {
      for (let id = 0; id < 6; id++) {
        if (contains(seedBounds(id), cursor.x, cursor.y)) handlers.select('seed', id);
      }
    }
  });
  window.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      handlers.advance();
      return;
    }
    if (handlers.overlay()) return;
    if (event.key === '1') handlers.select('water');
    if (event.key === '2') handlers.select('hoe');
    if (/^[3-8]$/.test(event.key)) handlers.select('seed', Number(event.key) - 3);
  });
}
