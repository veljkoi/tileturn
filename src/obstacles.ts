import { getLegalGroupFlips, isEdgeConnected, type BoardSize, type GridSquare } from "./geometry";

type RandomSource = () => number;

export function generateObstacles(
  board: BoardSize,
  movingTiles: ReadonlyArray<GridSquare>,
  count = 32,
  random: RandomSource = Math.random,
): GridSquare[] {
  const eligibleCellCount = board.columns * Math.max(0, board.rows - 4);
  if (!Number.isInteger(count) || count < 0 || count > eligibleCellCount) throw new Error("Obstacle count exceeds the eligible board area.");

  const eligibleCells: GridSquare[] = [];
  for (let row = 2; row < board.rows - 2; row += 1) {
    for (let column = 0; column < board.columns; column += 1) {
      eligibleCells.push({ column, row });
    }
  }

  for (let attempt = 0; attempt < 1_000; attempt += 1) {
    shuffle(eligibleCells, random);
    const obstacles = eligibleCells.slice(0, count);
    if (hasLegalOpeningMove(board, movingTiles, obstacles)) return obstacles;
  }
  throw new Error("Unable to generate an obstacle layout with a legal opening move.");
}

export function hasLegalOpeningMove(
  board: BoardSize,
  movingTiles: ReadonlyArray<GridSquare>,
  obstacles: ReadonlyArray<GridSquare>,
): boolean {
  for (let mask = 1; mask < 2 ** movingTiles.length; mask += 1) {
    const selected = movingTiles.filter((_, index) => mask & (1 << index));
    if (selected.length > 5 || !isEdgeConnected(selected)) continue;
    const unselected = movingTiles.filter((_, index) => !(mask & (1 << index)));
    if (getLegalGroupFlips(board, selected, [...unselected, ...obstacles]).length > 0) return true;
  }
  return false;
}

function shuffle<T>(values: T[], random: RandomSource): void {
  for (let index = values.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [values[index], values[other]] = [values[other], values[index]];
  }
}
