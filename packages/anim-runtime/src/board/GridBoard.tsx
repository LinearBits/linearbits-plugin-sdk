export interface GridBoardProps {
  grid: (number | string)[][];
  /** Per-cell class suffix → `.grid-cell.<tone>` (water | land | blocked | active | visited | path | fill | found | bad). */
  cellTone?: (r: number, c: number) => string;
  label?: (r: number, c: number) => string | number;
  /** Cell the algorithm is currently looking at (ring highlight). */
  active?: [number, number] | null;
  /** Explicit cell px. When omitted, size is derived from rows×cols (~280px budget). */
  cellSize?: number;
  onCellClick?: (r: number, c: number) => void;
}

const GRID_BUDGET = 280;
const CELL_MIN = 28;
const CELL_MAX = 36;

/** Fit a grid into ~280px on its longest side; clamps to density token range. */
export function resolveGridCellSize(rows: number, cols: number, explicit?: number): number {
  if (explicit != null) return explicit;
  const dim = Math.max(rows, cols, 1);
  return Math.max(CELL_MIN, Math.min(CELL_MAX, Math.floor(GRID_BUDGET / dim)));
}

/**
 * Generic grid/matrix board for grid-traversal (islands, flood fill) and 2-D DP
 * problems. Cells tint by `cellTone`; the `active` cell gets a ring.
 */
export function GridBoard({
  grid,
  cellTone,
  label,
  active = null,
  cellSize,
  onCellClick,
}: GridBoardProps) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const size = resolveGridCellSize(rows, cols, cellSize);
  return (
    <div
      className="grid-board"
      style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)` }}
      role="img"
      aria-label="grid board"
    >
      {grid.flatMap((row, r) =>
        row.map((v, c) => {
          const isActive = active && active[0] === r && active[1] === c;
          return (
            <div
              key={`${r}-${c}`}
              className={`grid-cell ${cellTone?.(r, c) ?? ''} ${isActive ? 'active' : ''} ${onCellClick ? 'nodrag' : ''}`}
              style={{
                width: size,
                height: size,
                cursor: onCellClick ? 'pointer' : undefined,
              }}
              onClick={onCellClick ? () => onCellClick(r, c) : undefined}
            >
              {label ? label(r, c) : v}
            </div>
          );
        }),
      )}
    </div>
  );
}
