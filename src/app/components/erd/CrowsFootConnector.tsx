import {
  type Cardinality,
  type Point,
  type Rect,
  rectCenter,
  rectEdgePoint,
} from "./entity-data";

interface CrowsFootConnectorProps {
  fromRect: Rect;
  toRect: Rect;
  fromCardinality: Cardinality;
  toCardinality: Cardinality;
  label: string;
  identifying?: boolean;
}

const STROKE = "var(--foreground)";
const IDENTIFYING_STROKE = "var(--chart-4)";

// Draw Crow's Foot notation at an endpoint.
// `p` is the endpoint (on the entity edge); `dir` is the unit vector pointing
// away from the entity, back along the line toward the relationship.
function endpointMarker(
  p: Point,
  dir: Point,
  cardinality: Cardinality,
  stroke: string,
) {
  const perp = { x: -dir.y, y: dir.x };
  const el = (mult: number) => ({ x: p.x + dir.x * mult, y: p.y + dir.y * mult });

  if (cardinality === "one") {
    const c = el(12);
    return (
      <line
        x1={c.x + perp.x * 9}
        y1={c.y + perp.y * 9}
        x2={c.x - perp.x * 9}
        y2={c.y - perp.y * 9}
        stroke={stroke}
        strokeWidth={2}
      />
    );
  }

  // zero-or-many: crow's foot (three prongs) at the edge + a circle behind it.
  const spread = 11;
  const foot = el(14);
  const circle = el(22);
  return (
    <g>
      <line x1={foot.x} y1={foot.y} x2={p.x} y2={p.y} stroke={stroke} strokeWidth={2} />
      <line
        x1={foot.x}
        y1={foot.y}
        x2={p.x + perp.x * spread}
        y2={p.y + perp.y * spread}
        stroke={stroke}
        strokeWidth={2}
      />
      <line
        x1={foot.x}
        y1={foot.y}
        x2={p.x - perp.x * spread}
        y2={p.y - perp.y * spread}
        stroke={stroke}
        strokeWidth={2}
      />
      <circle
        cx={circle.x}
        cy={circle.y}
        r={5}
        fill="var(--card)"
        stroke={stroke}
        strokeWidth={2}
      />
    </g>
  );
}

function unit(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

export function CrowsFootConnector({
  fromRect,
  toRect,
  fromCardinality,
  toCardinality,
  label,
  identifying,
}: CrowsFootConnectorProps) {
  const stroke = identifying ? IDENTIFYING_STROKE : STROKE;

  const fromCenter = rectCenter(fromRect);
  const toCenter = rectCenter(toRect);
  const start = rectEdgePoint(fromRect, toCenter);
  const end = rectEdgePoint(toRect, fromCenter);

  const startDir = unit(start, end);
  const endDir = unit(end, start);

  const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };

  return (
    <g>
      {identifying ? (
        <>
          <line
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={stroke}
            strokeWidth={5}
            opacity={0.35}
          />
          <line
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={stroke}
            strokeWidth={2}
          />
        </>
      ) : (
        <line
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          stroke={stroke}
          strokeWidth={2}
        />
      )}

      {endpointMarker(start, startDir, fromCardinality, stroke)}
      {endpointMarker(end, endDir, toCardinality, stroke)}

      <g transform={`translate(${mid.x}, ${mid.y})`}>
        <rect
          x={-(label.length * 3.6 + 8)}
          y={-12}
          width={label.length * 7.2 + 16}
          height={22}
          rx={5}
          fill="var(--card)"
          stroke="var(--border)"
        />
        <text
          x={0}
          y={3}
          textAnchor="middle"
          fill="var(--foreground)"
          fontSize={12}
          fontStyle={identifying ? "italic" : "normal"}
        >
          {label}
        </text>
      </g>
    </g>
  );
}
