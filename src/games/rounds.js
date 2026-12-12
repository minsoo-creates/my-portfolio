export function randomIndex(count) {
  return Math.floor(Math.random() * count);
}

export function drawPlayers(players, count) {
  const pool = players.slice();
  return Array.from({ length: count }, () => pool.splice(randomIndex(pool.length), 1)[0]);
}

// Keep this board for the entire round. A bridge swaps two adjacent lanes,
// so every starting player has a different exit and just one finds the star.
export function makeLadder(count) {
  return {
    bridges: Array.from({ length: 8 + randomIndex(6) }, () => randomIndex(count - 1)),
    prize: randomIndex(count),
  };
}

export function traceLadder(bridges, start) {
  let column = start;
  const path = [[column, 0]];
  bridges.forEach((left, row) => {
    if (column === left || column === left + 1) {
      path.push([column, row + 1]);
      column = column === left ? left + 1 : left;
      path.push([column, row + 1]);
    }
  });
  path.push([column, bridges.length + 1]);
  return { start, path, exit: column };
}

export function narrowRange([low, high], target, guess) {
  if (guess < target) return [guess + 1, high];
  if (guess > target) return [low, guess - 1];
  return [target, target];
}
