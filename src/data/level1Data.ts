export interface GridCoord {
  row: number;
  col: number;
}

export interface MazeLevelConfig {
  gridSize: number;
  appleCount: number;
  bushCount: number;
}

export interface GeneratedBoard {
  gridSize: number;
  start: GridCoord;
  finish: GridCoord;
  apples: GridCoord[];
  bushes: GridCoord[];
  signature: string;
}

export const LEVEL_1_CONFIG: MazeLevelConfig = {
  gridSize: 3,
  appleCount: 3,
  bushCount: 2,
};

export const LEVEL_1_ASSETS = {
  rusaStandar: '/assets/animals/rusa-standar.png',
  rusaPusing: '/assets/animals/rusa-pusing.png',
  rusaBahagia: '/assets/animals/rusa-bahagia.png',
  semakBerduri: '/assets/objects/semak-berduri.png',
  buahApel: '/assets/objects/buah-apel.png',
  pohonCemara: '/assets/objects/pohon-cemara.png',
  guruSemangat: '/assets/characters/guru-semangat.png',
  zookeeperSemangat: '/assets/characters/zookeeper-semangat.png',
} as const;

export function coordKey(coord: GridCoord): string {
  return `${coord.row}-${coord.col}`;
}

export function isSameCoord(a: GridCoord, b: GridCoord): boolean {
  return a.row === b.row && a.col === b.col;
}

export function createBoardSignature(
  start: GridCoord,
  finish: GridCoord,
  apples: GridCoord[],
  bushes: GridCoord[]
): string {
  const appleKeys = apples.map(coordKey).sort().join(',');
  const bushKeys = bushes.map(coordKey).sort().join(',');
  return `S:${coordKey(start)}|F:${coordKey(finish)}|A:${appleKeys}|B:${bushKeys}`;
}

export function isBoardSolvable(
  gridSize: number,
  start: GridCoord,
  finish: GridCoord,
  apples: GridCoord[],
  bushes: GridCoord[]
): boolean {
  const bushKeys = new Set(bushes.map(coordKey));
  const finishKey = coordKey(finish);
  const startKey = coordKey(start);

  if (bushKeys.has(startKey) || bushKeys.has(finishKey)) return false;
  if (isSameCoord(start, finish)) return false;

  // Phase 1: BFS from start without entering bushes or the locked finish tile
  const visited = new Set<string>([startKey]);
  const queue: GridCoord[] = [start];
  const dirs: GridCoord[] = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const d of dirs) {
      const nr = curr.row + d.row;
      const nc = curr.col + d.col;
      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;
      const nKey = `${nr}-${nc}`;
      if (visited.has(nKey) || bushKeys.has(nKey) || nKey === finishKey) {
        continue;
      }
      visited.add(nKey);
      queue.push({ row: nr, col: nc });
    }
  }

  for (const apple of apples) {
    if (!visited.has(coordKey(apple))) {
      return false;
    }
  }

  // Phase 2: Once all apples are collected, finish must be adjacent to reachable area
  for (const d of dirs) {
    const nr = finish.row + d.row;
    const nc = finish.col + d.col;
    if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;
    if (visited.has(`${nr}-${nc}`)) {
      return true;
    }
  }

  return false;
}

function shuffleCoords(coords: GridCoord[]): GridCoord[] {
  const copy = [...coords];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateSolvableBoard(
  config: MazeLevelConfig = LEVEL_1_CONFIG,
  previousSignature?: string
): GeneratedBoard {
  const { gridSize, appleCount, bushCount } = config;
  const allCells: GridCoord[] = [];
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      allCells.push({ row, col });
    }
  }

  let firstValidFallback: GeneratedBoard | null = null;
  const maxAttempts = 300;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const shuffled = shuffleCoords(allCells);
    const start = shuffled[0];
    const finish = shuffled[1];
    const apples = shuffled.slice(2, 2 + appleCount);
    const bushes = shuffled.slice(2 + appleCount, 2 + appleCount + bushCount);

    if (!isBoardSolvable(gridSize, start, finish, apples, bushes)) {
      continue;
    }

    const signature = createBoardSignature(start, finish, apples, bushes);
    const candidate: GeneratedBoard = {
      gridSize,
      start,
      finish,
      apples,
      bushes,
      signature,
    };

    if (!firstValidFallback) {
      firstValidFallback = candidate;
    }

    if (!previousSignature || signature !== previousSignature) {
      return candidate;
    }
  }

  if (firstValidFallback) {
    return firstValidFallback;
  }

  // Deterministic guaranteed-solvable fallback
  const start = { row: 0, col: 0 };
  const finish = { row: gridSize - 1, col: gridSize - 1 };
  const defaultCollectibles: GridCoord[] =
    gridSize >= 6
      ? [
          { row: 0, col: 2 },
          { row: 1, col: 4 },
          { row: 2, col: 1 },
          { row: 3, col: 3 },
          { row: 4, col: 5 },
          { row: 5, col: 2 },
        ]
      : gridSize >= 5
        ? [
            { row: 0, col: 1 },
            { row: 1, col: 2 },
            { row: 2, col: 2 },
            { row: 3, col: 2 },
            { row: 3, col: 4 },
            { row: 2, col: 4 },
          ]
        : gridSize >= 4
          ? [
              { row: 0, col: 1 },
              { row: 1, col: 1 },
              { row: 2, col: 1 },
              { row: 3, col: 1 },
            ]
          : [
              { row: 0, col: 1 },
              { row: 1, col: 1 },
              { row: 2, col: 1 },
            ];
  const defaultObstacles: GridCoord[] =
    gridSize >= 6
      ? [
          { row: 0, col: 3 },
          { row: 1, col: 1 },
          { row: 1, col: 5 },
          { row: 2, col: 3 },
          { row: 3, col: 0 },
          { row: 3, col: 4 },
          { row: 4, col: 2 },
          { row: 5, col: 0 },
        ]
      : gridSize >= 5
        ? [
            { row: 0, col: 3 },
            { row: 1, col: 4 },
            { row: 2, col: 0 },
            { row: 3, col: 0 },
            { row: 4, col: 1 },
            { row: 1, col: 0 },
          ]
        : gridSize >= 4
          ? [
              { row: 0, col: 3 },
              { row: 1, col: 3 },
              { row: 2, col: 0 },
              { row: 3, col: 0 },
            ]
          : [
              { row: 0, col: 2 },
              { row: 2, col: 0 },
            ];
  const apples = defaultCollectibles.slice(0, appleCount);
  const bushes = defaultObstacles.slice(0, bushCount);

  return {
    gridSize,
    start,
    finish,
    apples,
    bushes,
    signature: createBoardSignature(start, finish, apples, bushes),
  };
}

export type HintDirection = 'up' | 'down' | 'left' | 'right';

export interface HintStep {
  nextCell: GridCoord;
  direction: HintDirection;
  stepIndex: number;
  isDestination: boolean;
}

export function findHintPathSteps(
  board: GeneratedBoard,
  currentPos: GridCoord,
  collectedKeys: string[],
  maxSteps = 3
): HintStep[] {
  const { gridSize, finish, apples, bushes } = board;
  const bushKeys = new Set(bushes.map(coordKey));
  const collectedSet = new Set(collectedKeys);
  const remainingCollectibles = apples.filter(
    (item) => !collectedSet.has(coordKey(item))
  );
  const allCollected = remainingCollectibles.length === 0;

  const targetKeys = allCollected
    ? new Set([coordKey(finish)])
    : new Set(remainingCollectibles.map(coordKey));

  const startKey = coordKey(currentPos);
  if (targetKeys.has(startKey)) {
    return [];
  }

  const dirs: Array<{ dRow: number; dCol: number; dir: HintDirection }> = [
    { dRow: -1, dCol: 0, dir: 'up' },
    { dRow: 1, dCol: 0, dir: 'down' },
    { dRow: 0, dCol: -1, dir: 'left' },
    { dRow: 0, dCol: 1, dir: 'right' },
  ];

  const queue: GridCoord[] = [currentPos];
  const visited = new Set<string>([startKey]);
  const parentMap = new Map<
    string,
    { prevKey: string | null; coord: GridCoord; dir?: HintDirection }
  >();
  parentMap.set(startKey, { prevKey: null, coord: currentPos });

  let foundKey: string | null = null;

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const currKey = coordKey(curr);

    for (const step of dirs) {
      const nr = curr.row + step.dRow;
      const nc = curr.col + step.dCol;
      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;

      const nKey = `${nr}-${nc}`;
      if (visited.has(nKey) || bushKeys.has(nKey)) continue;

      // Locked finish tile cannot be entered until all items are collected
      if (!allCollected && nKey === coordKey(finish)) continue;

      visited.add(nKey);
      parentMap.set(nKey, {
        prevKey: currKey,
        coord: { row: nr, col: nc },
        dir: step.dir,
      });

      if (targetKeys.has(nKey)) {
        foundKey = nKey;
        break;
      }

      queue.push({ row: nr, col: nc });
    }

    if (foundKey) break;
  }

  if (!foundKey) return [];

  // Reconstruct full shortest path from currentPos -> foundKey
  const reversedSteps: Array<{ nextCell: GridCoord; direction: HintDirection }> = [];
  let traceKey: string | null = foundKey;

  while (traceKey && traceKey !== startKey) {
    const node = parentMap.get(traceKey);
    if (!node || !node.dir) break;
    reversedSteps.push({
      nextCell: node.coord,
      direction: node.dir,
    });
    traceKey = node.prevKey;
  }

  const fullPath = reversedSteps.reverse();
  const sliced = fullPath.slice(0, Math.max(1, maxSteps));

  return sliced.map((step, idx) => ({
    nextCell: step.nextCell,
    direction: step.direction,
    stepIndex: idx,
    isDestination: idx === sliced.length - 1,
  }));
}

export function findNextHintStep(
  board: GeneratedBoard,
  currentPos: GridCoord,
  collectedKeys: string[]
): HintStep | null {
  return findHintPathSteps(board, currentPos, collectedKeys, 1)[0] ?? null;
}

export function findSmartIdleHintSteps(
  board: GeneratedBoard,
  currentPos: GridCoord,
  collectedKeys: string[]
): HintStep[] {
  return findHintPathSteps(
    board,
    currentPos,
    collectedKeys,
    board.gridSize * board.gridSize
  );
}

